import express from "express";
import { isAuth, isRecruiter } from "../middlewares/auth.js";
import uploadFile from "../middlewares/multer.js";
import {
    createCompany,
    createJob,
    deleteCompany,
    getAllActiveJobs,
    getApplicationsForJob,
    getCompanyDetails,
    getMyCompanies,
    getSingleJob,
    updateApplication,
    updateJob,
} from "../controllers/job.js";

const router = express.Router();

router.post("/company/new", isAuth, isRecruiter, uploadFile, createCompany);
router.get("/company/all", isAuth, isRecruiter, getMyCompanies);
router.get("/company/:companyId", getCompanyDetails);
router.delete("/company/:companyId", isAuth, isRecruiter, deleteCompany);

router.get("/application/:jobId", isAuth, isRecruiter, getApplicationsForJob);
router.put("/application/update/:applicationId", isAuth, isRecruiter, updateApplication);

// "/all" must stay above "/:jobId"
router.post("/new", isAuth, isRecruiter, createJob);
router.get("/all", getAllActiveJobs);
router.get("/:jobId", getSingleJob);
router.put("/:jobId", isAuth, isRecruiter, updateJob);

export default router;
