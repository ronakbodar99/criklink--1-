// Utility to test API connection
export const testPostAPI = async () => {
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  
  console.log('Testing API connection to:', API_BASE_URL);
  
  try {
    // Test 1: Check if server is reachable
    const healthCheck = await fetch(`${API_BASE_URL.replace('/api', '')}/`);
    console.log('Health check:', healthCheck.status, healthCheck.statusText);
    
    // Test 2: Try to create a test post
    const testPost = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Test post',
        authorName: 'Test User',
        userType: 'player',
        availabilityStatus: 'available',
      }),
    });
    
    const response = await testPost.json();
    console.log('Test post response:', response);
    
    return { success: true, response };
  } catch (error) {
    console.error('API Test failed:', error);
    return { success: false, error: error.message };
  }
};
