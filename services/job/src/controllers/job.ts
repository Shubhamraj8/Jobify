import axios from "axios";
import { AuthenticatedRequest } from "../middlewares/auth.js";
import { publishToTopic } from "../producer.js";
import { applicationStatusTemplate } from "../template.js";
import getBuffer from "../utils/buffer.js";
import { sql } from "../utils/db.js";
import ErrorHandler from "../utils/errorHandler.js";
import { TryCatch } from "../utils/TryCatch.js";

const MAX_COMPANIES = 3;
const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const WORK_LOCATIONS = ["On-site", "Remote", "Hybrid"];
const APPLICATION_STATUSES = ["Submitted", "Rejected", "Hired"];

const validateJob = (job: any) => {
    if (!job.title || !job.description || !job.role) {
        throw new ErrorHandler(400, "Title, description and role are required");
    }
    if (!JOB_TYPES.includes(job.job_type)) {
        throw new ErrorHandler(400, `job_type must be one of: ${JOB_TYPES.join(", ")}`);
    }
    if (!WORK_LOCATIONS.includes(job.work_location)) {
        throw new ErrorHandler(400, `work_location must be one of: ${WORK_LOCATIONS.join(", ")}`);
    }
    if (!Number.isInteger(Number(job.openings)) || Number(job.openings) < 1) {
        throw new ErrorHandler(400, "Openings must be a whole number of at least 1");
    }
    if (job.salary != null && !(Number(job.salary) >= 0)) {
        throw new ErrorHandler(400, "Salary must be a positive number");
    }
};

export const createCompany = TryCatch(async (req: AuthenticatedRequest, res) => {
    const recruiterId = req.user!.user_id;
    const { name, description, website } = req.body || {};

    if (!name || !description || !website) {
        throw new ErrorHandler(400, "All fields are required");
    }

    const file = req.file;
    if (!file) {
        throw new ErrorHandler(400, "Company logo file is required");
    }

    const existingCompanies = await sql`
    SELECT company_id FROM companies WHERE name = ${name}
    `;
    if (existingCompanies.length > 0) {
        throw new ErrorHandler(409, `A company with the name ${name} already exists`);
    }

    const myCompanies = await sql`
    SELECT company_id FROM companies WHERE recruiter_id = ${recruiterId}
    `;
    if (myCompanies.length >= MAX_COMPANIES) {
        throw new ErrorHandler(403, `You can only create ${MAX_COMPANIES} companies`);
    }

    const fileBuffer = getBuffer(file);
    if (!fileBuffer || !fileBuffer.content) {
        throw new ErrorHandler(500, "Failed to create file buffer");
    }

    const { data } = await axios.post<{ url: string; public_id: string }>(
        `${process.env.UPLOAD_SERVICE}/api/utils/upload`,
        { buffer: fileBuffer.content }
    );

    const [company] = await sql`
    INSERT INTO companies (name, description, website, logo, logo_public_id, recruiter_id)
    VALUES (${name}, ${description}, ${website}, ${data.url}, ${data.public_id}, ${recruiterId})
    RETURNING *
    `;

    res.status(201).json({
        message: "Company created successfully",
        company,
    });
});

export const deleteCompany = TryCatch(async (req: AuthenticatedRequest, res) => {
    const deleted = await sql`
    DELETE FROM companies
    WHERE company_id = ${req.params.companyId} AND recruiter_id = ${req.user!.user_id}
    RETURNING company_id
    `;

    if (deleted.length === 0) {
        throw new ErrorHandler(404, "Company not found or you are not authorized to delete it");
    }

    res.json({
        message: "Company and all associated jobs have been deleted",
    });
});

export const getMyCompanies = TryCatch(async (req: AuthenticatedRequest, res) => {
    const companies = await sql`
    SELECT * FROM companies WHERE recruiter_id = ${req.user!.user_id} ORDER BY created_at DESC
    `;

    res.json(companies);
});

export const getCompanyDetails = TryCatch(async (req, res) => {
    const { companyId } = req.params;

    const [company] = await sql`
    SELECT * FROM companies WHERE company_id = ${companyId}
    `;
    if (!company) {
        throw new ErrorHandler(404, "Company not found");
    }

    const jobs = await sql`
    SELECT * FROM jobs WHERE company_id = ${companyId} ORDER BY created_at DESC
    `;

    res.json({ ...company, jobs });
});

export const createJob = TryCatch(async (req: AuthenticatedRequest, res) => {
    const recruiterId = req.user!.user_id;
    const job = req.body || {};
    validateJob(job);

    const companies = await sql`
    SELECT company_id FROM companies
    WHERE company_id = ${job.company_id ?? null} AND recruiter_id = ${recruiterId}
    `;
    if (companies.length === 0) {
        throw new ErrorHandler(404, "Company not found");
    }

    const [newJob] = await sql`
    INSERT INTO jobs (title, description, salary, location, job_type, openings, role,
    work_location, company_id, posted_by_recruiter_id)
    VALUES (${job.title}, ${job.description}, ${job.salary ?? null}, ${job.location ?? null},
    ${job.job_type}, ${job.openings}, ${job.role}, ${job.work_location}, ${job.company_id}, ${recruiterId})
    RETURNING *
    `;

    res.status(201).json({
        message: "Job posted successfully",
        job: newJob,
    });
});

export const updateJob = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { jobId } = req.params;

    const [existingJob] = await sql`SELECT * FROM jobs WHERE job_id = ${jobId}`;
    if (!existingJob) {
        throw new ErrorHandler(404, "Job not found");
    }
    if (existingJob.posted_by_recruiter_id !== req.user!.user_id) {
        throw new ErrorHandler(403, "Forbidden: You are not allowed");
    }

    // fields left out of the request keep their current value
    const job: any = { ...existingJob, ...req.body };
    validateJob(job);
    if (typeof job.is_active !== "boolean") {
        throw new ErrorHandler(400, "is_active must be true or false");
    }

    const [updatedJob] = await sql`
    UPDATE jobs SET title = ${job.title}, description = ${job.description}, salary = ${job.salary},
    location = ${job.location}, job_type = ${job.job_type}, openings = ${job.openings}, role = ${job.role},
    work_location = ${job.work_location}, is_active = ${job.is_active}
    WHERE job_id = ${jobId}
    RETURNING *
    `;

    res.json({
        message: "Job updated successfully",
        job: updatedJob,
    });
});

// shortcut: returns every matching job, add LIMIT/OFFSET when the list gets long
export const getAllActiveJobs = TryCatch(async (req, res) => {
    const title = `%${req.query.title ?? ""}%`;
    const location = `%${req.query.location ?? ""}%`;

    const jobs = await sql`
    SELECT j.*, c.name AS company_name, c.logo AS company_logo, c.description AS company_description
    FROM jobs j JOIN companies c ON j.company_id = c.company_id
    WHERE j.is_active AND j.title ILIKE ${title} AND COALESCE(j.location, '') ILIKE ${location}
    ORDER BY j.created_at DESC
    `;

    res.json(jobs);
});

export const getSingleJob = TryCatch(async (req, res) => {
    const [job] = await sql`
    SELECT j.*, c.name AS company_name, c.logo AS company_logo, c.description AS company_description
    FROM jobs j JOIN companies c ON j.company_id = c.company_id
    WHERE j.job_id = ${req.params.jobId}
    `;
    if (!job) {
        throw new ErrorHandler(404, "Job not found");
    }

    res.json(job);
});

export const getApplicationsForJob = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { jobId } = req.params;

    const [job] = await sql`
    SELECT posted_by_recruiter_id FROM jobs WHERE job_id = ${jobId}
    `;
    if (!job) {
        throw new ErrorHandler(404, "Job not found");
    }
    if (job.posted_by_recruiter_id !== req.user!.user_id) {
        throw new ErrorHandler(403, "Forbidden: You are not allowed");
    }

    const applications = await sql`
    SELECT * FROM applications WHERE job_id = ${jobId}
    ORDER BY subscribed DESC, applied_at ASC
    `;

    res.json(applications);
});

export const updateApplication = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { applicationId } = req.params;
    const { status } = req.body || {};

    if (!APPLICATION_STATUSES.includes(status)) {
        throw new ErrorHandler(400, `status must be one of: ${APPLICATION_STATUSES.join(", ")}`);
    }

    const [application] = await sql`
    SELECT a.applicant_email, j.title, j.posted_by_recruiter_id
    FROM applications a JOIN jobs j ON a.job_id = j.job_id
    WHERE a.application_id = ${applicationId}
    `;
    if (!application) {
        throw new ErrorHandler(404, "Application not found");
    }
    if (application.posted_by_recruiter_id !== req.user!.user_id) {
        throw new ErrorHandler(403, "Forbidden: You are not allowed");
    }

    const [updatedApplication] = await sql`
    UPDATE applications SET status = ${status} WHERE application_id = ${applicationId}
    RETURNING *
    `;

    publishToTopic("send-mail", {
        to: application.applicant_email,
        subject: "Application update - Jobify",
        html: applicationStatusTemplate(application.title),
    }).catch((err) => {
        console.error("Failed to send message", err);
    });

    res.json({
        message: "Application updated",
        application: updatedApplication,
    });
});
