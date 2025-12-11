import api from "./api";

const complaintService = {
    
    createComplaint: async (formData) => {
        try {
            const response = await api.post("/complaint", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            return response.data;
        } catch (error) {
            console.error("Failed to create complaint:", error);
            throw error;
        }
    }
};

export default complaintService;
