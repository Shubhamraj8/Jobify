"use client";

import { useCallback, useEffect, useState } from "react";

export const AUTH = `${process.env.NEXT_PUBLIC_AUTH_SERVICE || "http://localhost:5000"}/api/auth`;
export const UTILS = `${process.env.NEXT_PUBLIC_UTILS_SERVICE || "http://localhost:5001"}/api/utils`;
export const USER = `${process.env.NEXT_PUBLIC_USER_SERVICE || "http://localhost:5002"}/api/user`;
export const JOB = `${process.env.NEXT_PUBLIC_JOB_SERVICE || "http://localhost:5003"}/api/job`;
export const PAYMENT = `${process.env.NEXT_PUBLIC_PAYMENT_SERVICE || "http://localhost:5004"}/api/payment`;

export const api = async <T = { message: string }>(url: string, method = "GET", body?: object): Promise<T> => {
  const token = localStorage.getItem("token");
  const isForm = body instanceof FormData;

  const res = await fetch(url, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { "Content-Type": "application/json" }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  }).catch(() => {
    throw new Error("Can't reach the server. Check that the services are running and try again.");
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || "Something went wrong. Please try again.");
  return data;
};

// pass null to skip the request
export const useFetch = <T,>(url: string | null) => {
  const [state, setState] = useState<{ url?: string; data?: T; error?: string }>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!url) return;
    let ignore = false;
    api<T>(url)
      .then((data) => !ignore && setState({ url, data }))
      .catch((e) => !ignore && setState({ url, error: e.message }));
    return () => {
      ignore = true;
    };
  }, [url, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = url && state.url === url ? state : {};
  return { data: current.data, error: current.error, reload };
};
