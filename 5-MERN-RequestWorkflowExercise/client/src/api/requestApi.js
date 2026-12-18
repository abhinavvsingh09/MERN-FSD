
import axiosClient from "./axiosClient";

export const createRequest = (data) =>
  axiosClient.post("/requests", data);

export const getMyRequests = () =>
  axiosClient.get("/requests/my");

export const getAllRequests = () =>
  axiosClient.get("/requests");

export const getRequestById = (id) =>
  axiosClient.get(`/requests/${id}`);

export const updateRequest = (id, data) =>
  axiosClient.put(`/requests/${id}`, data);

export const submitRequest = (id) =>
  axiosClient.patch(`/requests/${id}/submit`);

export const discardRequest = (id) =>
  axiosClient.patch(`/requests/${id}/discard`);

export const cancelRequest = (id) =>
  axiosClient.patch(`/requests/${id}/cancel`);

export const reviewRequest = (id, data) =>
  axiosClient.patch(`/requests/${id}/review`, data);
