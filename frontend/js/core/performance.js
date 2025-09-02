// Performance optimizations for COPAPI frontend
class PerformanceOptimizer {
    constructor() {
        this.cache = new Map();
        this.debounceTimers = new Map();
        this.requestQueue = [];
        this.isProcessingQueue = false;
    }

    // Debounce function calls to reduce API requests
    debounce(key, func, delay = 300) {
        if (this.debounceTimers.has(key)) {
            clearTimeout(this.debounceTimers.get(key));
        }
        
        const timer = setTimeout(() => {
            func();
            this.debounceTimers.delete(key);
        }, delay);
        
        this.debounceTimers.set(key, timer);
    }

    // Cache API responses
    cacheResponse(key, data, ttl = 300000) { // 5 minutes default
        const expiry = Date.now() + ttl;
        this.cache.set(key, { data, expiry });
    }

    // Get cached response
    getCachedResponse(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() < cached.expiry) {
            return cached.data;
        }
        this.cache.delete(key);
        return null;
    }

    // Queue API requests to prevent overwhelming the server
    async queueRequest(requestFunc) {
        return new Promise((resolve, reject) => {
            this.requestQueue.push({ requestFunc, resolve, reject });
            this.processQueue();
        });
    }

    async processQueue() {
        if (this.isProcessingQueue || this.requestQueue.length === 0) {
            return;
        }

        this.isProcessingQueue = true;
        
        while (this.requestQueue.length > 0) {
            const { requestFunc, resolve, reject } = this.requestQueue.shift();
            
            try {
                const result = await requestFunc();
                resolve(result);
            } catch (error) {
                reject(error);
            }
            
            // Small delay between requests to prevent overwhelming server
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        
        this.isProcessingQueue = false;
    }

    // Optimize table rendering for large datasets
    optimizeTableRendering(data, container, renderFunc, pageSize = 50) {
        const totalPages = Math.ceil(data.length / pageSize);
        let currentPage = 0;

        const renderPage = (page) => {
            const start = page * pageSize;
            const end = start + pageSize;
            const pageData = data.slice(start, end);
            
            container.innerHTML = '';
            renderFunc(pageData, container);
            
            // Add pagination controls
            this.addPaginationControls(container, page, totalPages, renderPage);
        };

        renderPage(0);
    }

    addPaginationControls(container, currentPage, totalPages, renderFunc) {
        const paginationDiv = document.createElement('div');
        paginationDiv.className = 'pagination-controls mt-3';
        
        const prevBtn = document.createElement('button');
        prevBtn.className = 'btn btn-sm btn-outline-primary me-2';
        prevBtn.textContent = 'Anterior';
        prevBtn.disabled = currentPage === 0;
        prevBtn.onclick = () => renderFunc(currentPage - 1);
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'btn btn-sm btn-outline-primary';
        nextBtn.textContent = 'Siguiente';
        nextBtn.disabled = currentPage >= totalPages - 1;
        nextBtn.onclick = () => renderFunc(currentPage + 1);
        
        const pageInfo = document.createElement('span');
        pageInfo.className = 'mx-3';
        pageInfo.textContent = /*html*/ `Página ${currentPage + 1} de ${totalPages}`;
        
        paginationDiv.appendChild(prevBtn);
        paginationDiv.appendChild(pageInfo);
        paginationDiv.appendChild(nextBtn);
        
        container.appendChild(paginationDiv);
    }

    // Clean up expired cache entries
    cleanupCache() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now >= value.expiry) {
                this.cache.delete(key);
            }
        }
    }
}

// Global performance optimizer instance
const performanceOptimizer = new PerformanceOptimizer();

// Clean up cache every 5 minutes
setInterval(() => {
    performanceOptimizer.cleanupCache();
}, 300000);

// Export for use in other modules
window.performanceOptimizer = performanceOptimizer;
