import api from '../api/client';
import { showMessage } from '../components/modalService';

export const handleOpenFile = async (fileUrl: string) => {
  try {
    // Fetch the file with the JWT token
    const response = await api.get(fileUrl, { responseType: 'blob' });
    const contentType = response.headers['content-type'];
    const blob = new Blob([response.data], { type: typeof contentType === 'string' ? contentType : undefined });
    const url = window.URL.createObjectURL(blob);
    
    // Open in a new tab
    window.open(url, '_blank');
  } catch (error) {
    console.error("Failed to open file", error);
    await showMessage('Failed to open file.', { title: 'Unable to open file' });
  }
};

export const handleDownloadFile = async (fileUrl: string, fileName: string) => {
  try {
    // Fetch the file with the JWT token
    const response = await api.get(fileUrl, { responseType: 'blob' });
    const contentType = response.headers['content-type'];
    const blob = new Blob([response.data], { type: typeof contentType === 'string' ? contentType : undefined });
    const url = window.URL.createObjectURL(blob);
    
    // Create a temporary link to trigger download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName); // Forces download
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to download file", error);
    await showMessage('Failed to download file.', { title: 'Unable to download file' });
  }
};