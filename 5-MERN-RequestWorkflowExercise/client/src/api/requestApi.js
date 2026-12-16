import axiosClient from "./axiosClient";

export const createRequest = (data) => axiosClient.post("/requests", data);
export const getMyRequests = () => axiosClient.get("/requests/my");
export const getAllRequests = () => axiosClient.get("/requests");
export const getRequestById = (id) => axiosClient.get(`/requests/${id}`);
export const updateRequest = (id, data) => axiosClient.patch(`/requests/${id}`, data);
export const submitRequest = (id) => axiosClient.patch(`/requests/${id}/submit`);
export const deleteRequest = (id) => axiosClient.delete(`/requests/${id}`);
export const cancelRequest = (id) => axiosClient.patch(`/requests/${id}/cancel`);
export const updateRequestStatus = (id, data) =>
  axiosClient.patch(`/requests/${id}/status`, data);
