import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
    const [files, setFiles] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [dragOver, setDragOver] = useState(false);

    useEffect(() => {
        fetchFiles();
    }, []);

    const fetchFiles = async () => {
        try {
            const res = await axios.get('/api/files');
            setFiles(res.data);
        } catch (err) {
            console.error('Failed to fetch files:', err);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
    };

    const handleFiles = (fileList) => {
        const filesArray = Array.from(fileList);
        uploadFiles(filesArray);
    };

    const uploadFiles = async (files) => {
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));

        try {
            const res = await axios.post('/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percent);
                },
            });
            if (res.status === 200) {
                fetchFiles();
                setUploadProgress(0);
            }
        } catch (err) {
            alert('Upload failed');
            setUploadProgress(0);
            console.error('Upload error:', err);
        }
    };

    const handleDownload = async (filename) => {
        try {
            const response = await axios.get(`/api/download/${encodeURIComponent(filename)}`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Error downloading file.');
            console.error('Download error:', err);
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial' }}>
            <h2>Upload Files</h2>
            <div
                style={{
                    border: '2px dashed #ccc',
                    padding: '40px',
                    textAlign: 'center',
                    backgroundColor: dragOver ? '#f0f0f0' : '#fff',
                    cursor: 'pointer',
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('fileInput').click()}
            >
                Drag & Drop Files or Click to Select
                <input
                    id="fileInput"
                    type="file"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => handleFiles(e.target.files)}
                />
            </div>
            {uploadProgress > 0 && (
                <div style={{ marginTop: '10px', height: '10px', background: '#eee', borderRadius: '5px' }}>
                    <div
                        style={{
                            width: `${uploadProgress}%`,
                            height: '100%',
                            backgroundColor: '#4caf50',
                            borderRadius: '5px',
                        }}
                    ></div>
                </div>
            )}

            <h2 style={{ marginTop: '40px' }}>Uploaded Files</h2>
            <ul>
                {files.map((file) => (
                    <li key={file} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span>{file}</span>
                        <button onClick={() => handleDownload(file)}>Download</button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default App;







const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3001; // or any port you prefer

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Setup multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

// Serve static files (for React build if needed)
app.use(express.static(path.join(__dirname, 'build')));

// API: get list of files
app.get('/api/files', (req, res) => {
    fs.readdir(uploadDir, (err, files) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(files);
    });
});

// API: upload files
app.post('/api/upload', upload.array('files'), (req, res) => {
    res.json({ uploaded: req.files.map(f => f.filename) });
});

// API: download file
app.get('/api/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(uploadDir, filename);
    if (fs.existsSync(filepath)) {
        res.download(filepath);
    } else {
        res.status(404).json({ message: 'File not found' });
    }
});

// For production, serve React from build folder
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'build', 'index.html'));
// });

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});