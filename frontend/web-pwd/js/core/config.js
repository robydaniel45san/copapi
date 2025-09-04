// Configuración global de la aplicación (Screaming Architecture)
const CONFIG = {
    // Base URL para APIs - Cloud Workstations backend
    API_BASE_URL: 'https://5050-firebase-copapiv1-estable-1756860402898.cluster-r7kbxfo3fnev2vskbkhhphetq6.cloudworkstations.dev/api',
    
    // Estructura de endpoints alineada con el backend
    ENDPOINTS: {
        AUTH: {
            LOGIN: '/auth/login',
            REGISTER: '/auth/register',
            PROFILE: '/auth/profile',
            ME: '/auth/me',
            VALIDATE_TOKEN: '/auth/validate-token'
        },
        MATERIALS: {
            LIST: '/materials',
            CREATE: '/materials',
            UPDATE: '/materials',
            DELETE: '/materials',
            STOCK: '/materials/stock',
            LOW_STOCK: '/materials/low-stock'
        },
        PROJECTS: {
            LIST: '/projects',
            CREATE: '/projects',
            UPDATE: '/projects',
            DELETE: '/projects'
        },
        INVENTORY: {
            INGRESS: '/inventory/ingress',
            EGRESS: '/inventory/egress',
            STOCK: '/inventory/stock'
        },
        REPORTS: {
            INVENTORY_SUMMARY: '/reports/inventory-summary',
            MOVEMENTS: '/reports/movements',
            PROJECT_MATERIALS: '/reports/project-materials',
            LOW_STOCK: '/reports/low-stock',
            MONTHLY_SUMMARY: '/reports/monthly-summary',
            DASHBOARD: '/reports/dashboard'
        }
    },
    
    // Configuración de UI
    UI: {
        ITEMS_PER_PAGE: 10,
        TOAST_DURATION: 3000,
        MODAL_ANIMATION_DURATION: 300,
        DATE_FORMAT: 'DD/MM/YYYY',
        TIME_FORMAT: 'HH:mm'
    },
    
    // Catálogos de datos
    MATERIAL_CATEGORIES: [
        'CEMENTO',
        'ACERO',
        'AGREGADOS',
        'HERRAMIENTAS',
        'EQUIPOS',
        'OTROS'
    ],
    
    PROJECT_STATUSES: [
        'PLANNING',
        'ACTIVE',
        'PAUSED',
        'COMPLETED',
        'CANCELLED'
    ],
    
    MATERIAL_UNITS: [
        'KG',
        'TON',
        'M3',
        'M2',
        'M',
        'UND',
        'GAL',
        'LT'
    ]
};

// Exportar para uso global (compatibilidad con Vanilla JS)
window.CONFIG = CONFIG;