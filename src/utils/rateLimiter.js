export class RateLimiter {
  constructor(requestsPerMinute = 60) {
    this.requestsPerMinute = requestsPerMinute;
    this.queue = [];
    this.requestTimestamps = [];
    this.isProcessing = false;
  }

  async addRequest(fn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ fn, resolve, reject });
      this.processQueue();
    });
  }

  async processQueue() {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0) {
      // Remove timestamps older than 1 minute
      const now = Date.now();
      this.requestTimestamps = this.requestTimestamps.filter(
        timestamp => now - timestamp < 60000
      );

      // Check if we can make a request
      if (this.requestTimestamps.length >= this.requestsPerMinute) {
        // Wait until the oldest request is 1 minute old
        const oldestTimestamp = this.requestTimestamps[0];
        const waitTime = 60000 - (now - oldestTimestamp);
        if (waitTime > 0) {
          await new Promise(resolve => setTimeout(resolve, waitTime + 100));
          continue;
        }
      }

      // Process next request
      const { fn, resolve, reject } = this.queue.shift();
      this.requestTimestamps.push(Date.now());

      try {
        const result = await fn();
        resolve(result);
      } catch (error) {
        reject(error);
      }

      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.isProcessing = false;
  }

  getRequestsInLastMinute() {
    const now = Date.now();
    this.requestTimestamps = this.requestTimestamps.filter(
      timestamp => now - timestamp < 60000
    );
    return this.requestTimestamps.length;
  }

  getEstimatedWaitTime() {
    if (this.requestTimestamps.length < this.requestsPerMinute) {
      return 0;
    }
    const now = Date.now();
    const oldestTimestamp = this.requestTimestamps[0];
    return Math.max(0, 60000 - (now - oldestTimestamp));
  }
}

export const rateLimiter = new RateLimiter(54); // 90% of 60 for safety
