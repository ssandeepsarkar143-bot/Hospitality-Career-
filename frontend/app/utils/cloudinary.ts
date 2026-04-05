import axios from 'axios';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  resource_type: string;
  format: string;
}

export async function uploadToCloudinary(
  fileUri: string,
  fileName: string,
  mimeType: string,
  folder: string = 'uploads',
  sessionToken: string
): Promise<CloudinaryUploadResult> {
  try {
    // Determine resource type based on mime type
    const resourceType = mimeType.startsWith('image/') ? 'image' : 'raw';
    
    // Get signature from backend
    const sigResponse = await axios.get(
      `${BACKEND_URL}/api/cloudinary/signature?resource_type=${resourceType}&folder=${folder}`,
      {
        headers: { Authorization: `Bearer ${sessionToken}` }
      }
    );
    
    const { signature, timestamp, cloud_name, api_key, folder: uploadFolder } = sigResponse.data;
    
    // Prepare form data
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      type: mimeType,
      name: fileName,
    } as any);
    formData.append('api_key', api_key);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);
    formData.append('folder', uploadFolder);
    
    // Upload to Cloudinary
    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloud_name}/${resourceType}/upload`;
    const uploadResponse = await axios.post(uploadUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return uploadResponse.data;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
}