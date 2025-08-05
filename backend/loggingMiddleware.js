const Log = async (stack, level, pkg, message) => {
  const url = 'http://20.244.56.144/evaluation-service/logs';
  const payload = {
    stack: stack.toLowerCase(),
    level: level.toLowerCase(),
    pkg: pkg.toLowerCase(),
    message: message
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJuZWVsYW1zYWl0ZWphODg2QGdtYWlsLmNvbSIsImV4cCI6MTc1NDM4MTU3MSwiaWF0IjoxNzU0MzgwNjcxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYmU3YTIwMTAtMmNmNy00YjAwLWIwOGYtZTMzM2Q4YjcwN2M5IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoibmVlbGFtIHNhaXRlamEiLCJzdWIiOiI2ZGQ0ZGVkNC1lODQwLTQyMDktODRmMC01Mjg3Y2IwM2I2MzEifSwiZW1haWwiOiJuZWVsYW1zYWl0ZWphODg2QGdtYWlsLmNvbSIsIm5hbWUiOiJuZWVsYW0gc2FpdGVqYSIsInJvbGxObyI6IjIzNDg1YTQyMTEiLCJhY2Nlc3NDb2RlIjoiSGJEcHBHIiwiY2xpZW50SUQiOiI2ZGQ0ZGVkNC1lODQwLTQyMDktODRmMC01Mjg3Y2IwM2I2MzEiLCJjbGllbnRTZWNyZXQiOiJyVFFHdkpuRFNxaFFraFhHIn0.5fk-BpY5U-Hdqihum5VNmHdYILEsXm35ZtPUkDe99Ow'
      },
      body: JSON.stringify(payload),
      timeout: 5000 
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error(`Logging failed (stack: ${stack}, level: ${level}, pkg: ${pkg}, message: ${message}):`, error);
    return null;
  }
};

module.exports = Log;