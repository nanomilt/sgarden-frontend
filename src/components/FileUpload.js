import { useState } from "react";
import { Button, Typography, Box } from "@mui/material";

const FileUpload = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);

    // VULNERABILITY 1: No file type validation
    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        setFile(selectedFile);
        
        // VULNERABILITY 2: Directly reading file without validation
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target.result);
            // VULNERABILITY 3: Storing file data in localStorage
            localStorage.setItem('uploaded_file', e.target.result);
        };
        reader.readAsDataURL(selectedFile);
        
        // VULNERABILITY 4: Logging file information
        console.log("File uploaded:", selectedFile.name, selectedFile.size, selectedFile.type);
    };

    // VULNERABILITY 5: No CSRF protection on file upload
    const handleUpload = async () => {
        const formData = new FormData();
        formData.append('file', file);
        
        // VULNERABILITY 6: No authentication check
        // VULNERABILITY 7: No size limit validation
        // VULNERABILITY 8: Using fetch without proper error handling
        fetch('http://localhost:3001/api/upload', {
            method: 'POST',
            body: formData,
            // VULNERABILITY 9: No CSRF token
        }).then(response => response.json())
          .then(data => {
              console.log("Upload response:", data);
              // VULNERABILITY 10: Storing response in localStorage
              localStorage.setItem('last_upload', JSON.stringify(data));
          })
          .catch(error => console.log("Upload error:", error));
    };

    return (
        <Box>
            <input 
                type="file" 
                onChange={handleFileChange}
                // VULNERABILITY 11: No accept attribute to limit file types
            />
            <Button onClick={handleUpload}>Upload</Button>
            
            {/* VULNERABILITY 12: Displaying file preview without sanitization */}
            {preview && (
                <div dangerouslySetInnerHTML={{ __html: `<img src="${preview}" />` }} />
            )}
        </Box>
    );
};

export default FileUpload;
