import axios from "axios";
import { useState } from "react";

function ComplaintForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    axios.post("http://localhost:3000/api/complaints", {
      title,
      description,
      category,
      location,
      imageUrl
    })
      .then(res => {
        alert("Complaint submitted successfully!");
      })
      .catch(err => {
        alert("Failed to submit complaint. Please try again.");
        console.error(err);
      });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" placeholder="Title"
        value={title} onChange={e => setTitle(e.target.value)} />

      <textarea placeholder="Description"
        value={description} onChange={e => setDescription(e.target.value)} />

      <input type="text" placeholder="Category"
        value={category} onChange={e => setCategory(e.target.value)} />

      <input type="text" placeholder="Location"
        value={location} onChange={e => setLocation(e.target.value)} />

      <input type="text" placeholder="Image URL"
        value={imageUrl} onChange={e => setImageUrl(e.target.value)} />

      <button type="submit">Submit Complaint</button>
    </form>
  );
}

export default ComplaintForm;
