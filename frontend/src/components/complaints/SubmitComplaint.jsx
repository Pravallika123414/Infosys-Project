import React, { useState } from "react";
import axios from "axios";
import "./SubmitComplaint.css";

const SubmitComplaint = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "CLEANLINESS",
    location: "",
    file: null,
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("location", formData.location);
    if (formData.file) data.append("file", formData.file);

    // REQUIRED BY BACKEND
    data.append("userId", "123"); // Replace with real userId

    try {
      const response = await axios.post(
        "http://localhost:8080/api/complaints/create",
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      alert("Complaint submitted successfully!");
      console.log(response.data);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to submit complaint. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="complaint-form-container">
      <h2>Submit a Complaint</h2>
      <form onSubmit={handleSubmit} className="complaint-form">

        <label>Title:</label>
        <input type="text" name="title" value={formData.title}
               onChange={handleChange} required />

        <label>Description:</label>
        <textarea name="description" value={formData.description}
                  onChange={handleChange} required />

        <label>Category:</label>
        <select name="category" value={formData.category}
                onChange={handleChange}>
          <option value="CLEANLINESS">Cleanliness</option>
          <option value="WATER_SUPPLY">Water Supply</option>
          <option value="ELECTRICITY">Electricity</option>
          <option value="ROAD_ISSUE">Road Issue</option>
          <option value="TRAFFIC">Traffic</option>
          <option value="OTHER">Other</option>
        </select>

        <label>Location:</label>
        <input type="text" name="location" value={formData.location}
               onChange={handleChange} required />

        <label>Upload Image:</label>
        <input type="file" name="file" accept="image/*"
               onChange={handleChange} />

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Complaint"}
        </button>
      </form>
    </div>
  );
};

export default SubmitComplaint;
