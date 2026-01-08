// dashboard.js
// Real-Time Smart Browser Surveillance Dashboard - FINAL FIXED VERSION

// ============================================
// MODULE PATTERN WITH CLOSURES FOR PRIVACY
// ============================================
const SurveillanceDashboard = (function() {
    // Private variables
    let monitoringActive = false;
    let eventLog = [];
    let scrollCount = 0;
    let sessionStartTime = Date.now();
    let lastClickTime = Date.now();
    let clickTimes = [];
    
    // User statistics
    let userStats = {
        clicks: 0,
        scrolls: 0,
        inputs: 0,
        idleTime: 0,
        lastActivity: Date.now()
    };
    
    // Graph data - FIXED: Proper moving graph
    let graphData = Array(30).fill(50); // Start with 50% baseline
    let graphUpdateInterval = null;
    
    // DOM elements
    const elements = {
        // Header
        monitoringStatus: document.getElementById('monitoringStatus'),
        statusText: document.getElementById('statusText'),
        
        // User stats
        logContainer: document.getElementById('logContainer'),
        logCount: document.getElementById('logCount'),
        clickCount: document.getElementById('clickCount'),
        scrollCount: document.getElementById('scrollCount'),
        inputCount: document.getElementById('inputCount'),
        idleTime: document.getElementById('idleTime'),
        updateTime: document.getElementById('updateTime'),
        
        // Pattern analyzer
        clickPattern: document.getElementById('clickPattern'),
        scrollPattern: document.getElementById('scrollPattern'),
        activityRhythm: document.getElementById('activityRhythm'),
        clickPatternVisual: document.getElementById('clickPatternVisual'),
        scrollPatternVisual: document.getElementById('scrollPatternVisual'),
        activityRhythmVisual: document.getElementById('activityRhythmVisual'),
        
        // Graph
        activityGraph: document.getElementById('activityGraph'),
        graphLine: document.getElementById('graphLine'),
        graphArea: document.getElementById('graphArea'),
        
        // Visualization
        visContainer: document.getElementById('visContainer'),
        
        // Performance
        processingSpeed: document.getElementById('processingSpeed'),
        memoryUsage: document.getElementById('memoryUsage'),
        systemLoad: document.getElementById('systemLoad'),
        processingSpeedFill: document.getElementById('processingSpeedFill'),
        memoryUsageFill: document.getElementById('memoryUsageFill'),
        systemLoadFill: document.getElementById('systemLoadFill'),
        
        // Session analytics
        sessionDuration: document.getElementById('sessionDuration'),
        engagementScore: document.getElementById('engagementScore'),
        avgClicks: document.getElementById('avgClicks'),
        
        // System status
        monitoringIndicator: document.getElementById('monitoringIndicator'),
        eventLoopIndicator: document.getElementById('eventLoopIndicator'),
        networkIndicator: document.getElementById('networkIndicator'),
        storageIndicator: document.getElementById('storageIndicator')
    };
    
    // Event handlers map
    const eventHandlers = new Map();
    
    // ============================================
    // GRAPH FUNCTIONS - FIXED
    // ============================================
    function initializeGraph() {
        // Reset graph data
        graphData = Array(30).fill(50);
        updateGraphVisualization();
        
        // Start graph update interval
        if (graphUpdateInterval) {
            clearInterval(graphUpdateInterval);
        }
        
        graphUpdateInterval = setInterval(() => {
            if (monitoringActive) {
                // Natural decay when no activity
                graphData.push(Math.max(10, graphData[graphData.length - 1] - 1));
                graphData.shift();
                updateGraphVisualization();
            }
        }, 1000);
    }
    
    function addGraphActivity(activityLevel = 5) {
        if (!monitoringActive) return;
        
        // Add activity spike to graph
        const lastValue = graphData[graphData.length - 1];
        const newValue = Math.min(90, lastValue + activityLevel);
        graphData.push(newValue);
        graphData.shift();
        updateGraphVisualization();
    }
    
    function updateGraphVisualization() {
        if (!elements.graphLine || !elements.graphArea) return;
        
        // Create path data
        const width = 500;
        const height = 150;
        const pointSpacing = width / (graphData.length - 1);
        
        let linePath = '';
        let areaPath = '';
        
        for (let i = 0; i < graphData.length; i++) {
            const x = i * pointSpacing;
            const y = height - (graphData[i] / 100 * height);
            
            if (i === 0) {
                linePath = `M ${x} ${y}`;
                areaPath = `M ${x} ${y}`;
            } else {
                linePath += ` L ${x} ${y}`;
                areaPath += ` L ${x} ${y}`;
            }
        }
        
        // Close area path
        areaPath += ` L ${width} ${height} L 0 ${height} Z`;
        
        // Update SVG paths
        elements.graphLine.setAttribute('d', linePath);
        elements.graphArea.setAttribute('d', areaPath);
    }
    
    // ============================================
    // REAL-TIME VISUALIZATION - FIXED
    // ============================================
    function addClickVisualization(x, y) {
        if (!elements.visContainer) return;
        
        // Create click point
        const point = document.createElement('div');
        point.className = 'click-point';
        
        // Position based on container size
        const containerWidth = elements.visContainer.clientWidth;
        const containerHeight = elements.visContainer.clientHeight;
        
        const posX = (x / window.innerWidth) * containerWidth;
        const posY = (y / window.innerHeight) * containerHeight;
        
        point.style.left = `${posX}px`;
        point.style.top = `${posY}px`;
        
        // Add to container
        elements.visContainer.appendChild(point);
        
        // Fade out animation
        setTimeout(() => {
            point.classList.add('fade-out');
            setTimeout(() => {
                if (point.parentNode === elements.visContainer) {
                    elements.visContainer.removeChild(point);
                }
            }, 500);
        }, 1000);
        
        // Limit points to 20
        const points = elements.visContainer.querySelectorAll('.click-point');
        if (points.length > 20) {
            points[0].remove();
        }
    }
    
    // ============================================
    // PATTERN ANALYSIS
    // ============================================
    function analyzePatterns(type, data) {
        const now = Date.now();
        
        switch(type) {
            case 'click':
                clickTimes.push(now);
                if (clickTimes.length > 10) clickTimes.shift();
                updateClickPatternAnalysis();
                break;
            case 'scroll':
                updateScrollPatternAnalysis(data.direction);
                break;
        }
        
        updateActivityRhythmAnalysis();
    }
    
    function updateClickPatternAnalysis() {
        if (clickTimes.length < 2) {
            elements.clickPattern.textContent = 'Analyzing';
            updatePatternVisual(elements.clickPatternVisual, 0.5);
            return;
        }
        
        // Calculate average interval
        const intervals = [];
        for (let i = 1; i < clickTimes.length; i++) {
            intervals.push(clickTimes[i] - clickTimes[i-1]);
        }
        
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        
        let pattern = 'Random';
        let visualWidth = 0.5;
        
        if (avgInterval < 1000) {
            pattern = 'Rapid';
            visualWidth = 0.9;
        } else if (avgInterval < 3000) {
            pattern = 'Regular';
            visualWidth = 0.7;
        } else {
            pattern = 'Sparse';
            visualWidth = 0.3;
        }
        
        elements.clickPattern.textContent = pattern;
        updatePatternVisual(elements.clickPatternVisual, visualWidth);
    }
    
    function updateScrollPatternAnalysis(direction) {
        let pattern = 'Balanced';
        let visualWidth = 0.5;
        
        if (scrollCount > 10) {
            pattern = 'Active';
            visualWidth = 0.8;
        } else if (scrollCount < 3) {
            pattern = 'Minimal';
            visualWidth = 0.3;
        }
        
        elements.scrollPattern.textContent = pattern;
        updatePatternVisual(elements.scrollPatternVisual, visualWidth);
    }
    
    function updateActivityRhythmAnalysis() {
        const totalEvents = userStats.clicks + userStats.scrolls + userStats.inputs;
        const sessionTime = (Date.now() - sessionStartTime) / 60000; // minutes
        
        let rhythm = 'Steady';
        let visualWidth = 0.5;
        
        if (sessionTime > 0) {
            const eventsPerMinute = totalEvents / sessionTime;
            
            if (eventsPerMinute > 10) {
                rhythm = 'High';
                visualWidth = 0.9;
            } else if (eventsPerMinute > 3) {
                rhythm = 'Moderate';
                visualWidth = 0.7;
            } else {
                rhythm = 'Low';
                visualWidth = 0.3;
            }
        }
        
        elements.activityRhythm.textContent = rhythm;
        updatePatternVisual(elements.activityRhythmVisual, visualWidth);
    }
    
    function updatePatternVisual(element, width) {
        if (element) {
            element.style.width = `${width * 100}%`;
        }
    }
    
    // ============================================
    // PERFORMANCE METRICS
    // ============================================
    function updatePerformanceMetrics() {
        // Calculate metrics based on actual activity
        const processingTime = Math.max(10, Math.min(100, 
            20 + (eventLog.length * 0.1) + Math.random() * 10
        ));
        
        const memoryUsage = Math.max(5, Math.min(95,
            30 + (eventLog.length * 0.3) + Math.random() * 15
        ));
        
        const systemLoad = Math.max(5, Math.min(95,
            20 + (userStats.clicks * 0.2) + (userStats.scrolls * 0.1) + Math.random() * 10
        ));
        
        // Update displays
        elements.processingSpeed.textContent = `${Math.round(processingTime)}ms`;
        elements.memoryUsage.textContent = `${Math.round(memoryUsage)}%`;
        elements.systemLoad.textContent = `${Math.round(systemLoad)}%`;
        
        // Update fill bars
        elements.processingSpeedFill.style.width = `${processingTime}%`;
        elements.memoryUsageFill.style.width = `${memoryUsage}%`;
        elements.systemLoadFill.style.width = `${systemLoad}%`;
    }
    
    // ============================================
    // SESSION ANALYTICS
    // ============================================
    function updateSessionAnalytics() {
        // Session duration
        const duration = Date.now() - sessionStartTime;
        const minutes = Math.floor(duration / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        elements.sessionDuration.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Engagement score
        const totalEvents = userStats.clicks + userStats.scrolls + userStats.inputs;
        const score = Math.min(100, Math.round(
            (userStats.clicks * 2) + 
            (userStats.scrolls * 1) + 
            (userStats.inputs * 3) -
            (userStats.idleTime * 0.5)
        ));
        elements.engagementScore.textContent = Math.max(0, score);
        
        // Average clicks per minute
        if (minutes > 0) {
            elements.avgClicks.textContent = (userStats.clicks / minutes).toFixed(1);
        } else {
            elements.avgClicks.textContent = userStats.clicks;
        }
    }
    
    // ============================================
    // SYSTEM STATUS
    // ============================================
    function updateSystemStatus() {
        // Update indicators based on actual state
        updateStatusIndicator(
            elements.monitoringIndicator, 
            monitoringActive ? 'active' : 'inactive',
            monitoringActive ? 'Active' : 'Inactive'
        );
        
        updateStatusIndicator(
            elements.eventLoopIndicator, 
            monitoringActive ? 'active' : 'inactive',
            monitoringActive ? 'Running' : 'Stopped'
        );
        
        updateStatusIndicator(
            elements.networkIndicator, 
            navigator.onLine ? 'active' : 'inactive',
            navigator.onLine ? 'Online' : 'Offline'
        );
        
        const storageStatus = eventLog.length < 50 ? 'active' : 
                            eventLog.length < 100 ? 'warning' : 'inactive';
        updateStatusIndicator(
            elements.storageIndicator, 
            storageStatus,
            storageStatus === 'active' ? 'Stable' : 
            storageStatus === 'warning' ? 'Warning' : 'Critical'
        );
    }
    
    function updateStatusIndicator(element, status, text) {
        if (!element) return;
        
        // Remove all status classes
        element.classList.remove('active', 'inactive', 'warning');
        element.classList.add(status);
        
        // Update text
        const span = element.querySelector('span');
        if (span) {
            span.textContent = text;
        }
        
        // Update dot color
        const dot = element.querySelector('.status-dot');
        if (dot) {
            dot.style.backgroundColor = 
                status === 'active' ? '#10b981' :
                status === 'warning' ? '#f59e0b' : '#ef4444';
        }
    }
    
    // ============================================
    // EVENT HANDLING
    // ============================================
    function setupEventDelegation() {
        // Click events - FIXED: Proper visualization and graph impact
        document.addEventListener('click', function(event) {
            if (!monitoringActive) return;
            
            // Add to graph
            addGraphActivity(8);
            
            // Add visualization
            addClickVisualization(event.clientX, event.clientY);
            
            handleUserEvent('click', {
                target: event.target.tagName,
                x: event.clientX,
                y: event.clientY,
                timestamp: new Date().toISOString()
            });
        });
        
        // Scroll events - FIXED: Proper graph impact
        let lastScrollTime = 0;
        document.addEventListener('scroll', function() {
            if (!monitoringActive) return;
            
            const now = Date.now();
            if (now - lastScrollTime > 200) { // Throttle
                addGraphActivity(5);
                lastScrollTime = now;
                
                handleUserEvent('scroll', {
                    direction: window.scrollY > lastScrollPosition ? 'down' : 'up',
                    position: window.scrollY,
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        let lastScrollPosition = window.scrollY;
        
        // Input events
        document.addEventListener('input', function(event) {
            if (!monitoringActive) return;
            
            // Debounce
            if (eventHandlers.has('inputDebounce')) {
                clearTimeout(eventHandlers.get('inputDebounce'));
            }
            
            const timeoutId = setTimeout(() => {
                addGraphActivity(6);
                
                handleUserEvent('input', {
                    target: event.target.tagName,
                    valueLength: event.target.value ? event.target.value.length : 0,
                    timestamp: new Date().toISOString()
                });
            }, 300);
            
            eventHandlers.set('inputDebounce', timeoutId);
        });
        
        // Idle time tracking
        let idleTimer = null;
        function resetIdleTimer() {
            if (idleTimer) clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
                userStats.idleTime += 5;
                updateIdleTimeDisplay();
            }, 5000);
        }
        
        document.addEventListener('mousemove', resetIdleTimer);
        document.addEventListener('keypress', resetIdleTimer);
        resetIdleTimer();
        
        // Network status
        window.addEventListener('online', updateSystemStatus);
        window.addEventListener('offline', updateSystemStatus);
    }
    
    function handleUserEvent(type, data) {
        // Update stats
        switch(type) {
            case 'click':
                userStats.clicks++;
                elements.clickCount.textContent = userStats.clicks;
                break;
            case 'scroll':
                scrollCount++;
                userStats.scrolls = scrollCount;
                elements.scrollCount.textContent = scrollCount;
                break;
            case 'input':
                userStats.inputs++;
                elements.inputCount.textContent = userStats.inputs;
                break;
        }
        
        userStats.lastActivity = Date.now();
        
        // Analyze patterns
        analyzePatterns(type, data);
        
        // Create event object
        const eventId = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const eventObject = {
            id: eventId,
            type,
            data,
            timestamp: new Date().toISOString()
        };
        
        // Store in event log
        eventLog.push(eventObject);
        
        // Update displays
        updateLogDisplay(eventObject);
        updatePerformanceMetrics();
        updateSessionAnalytics();
        updateSystemStatus();
        
        // Update timestamp
        elements.updateTime.textContent = new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }
    
    // ============================================
    // DISPLAY UPDATES
    // ============================================
    function updateLogDisplay(event) {
        elements.logCount.textContent = eventLog.length;
        
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-type-${event.type}`;
        
        const time = new Date(event.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        
        let eventDetail = '';
        switch(event.type) {
            case 'click':
                eventDetail = `Clicked at (${event.data.x}, ${event.data.y})`;
                break;
            case 'scroll':
                eventDetail = `Scrolled ${event.data.direction} to ${Math.round(event.data.position)}px`;
                break;
            case 'input':
                eventDetail = `Input (${event.data.valueLength} chars)`;
                break;
        }
        
        logEntry.innerHTML = `
            <div class="log-time">${time}</div>
            <div class="log-event">
                <strong>${event.type.toUpperCase()}</strong>: ${eventDetail}
            </div>
            <div class="log-detail">${event.id.substr(0, 12)}</div>
        `;
        
        elements.logContainer.prepend(logEntry);
        
        // Limit to 20 entries
        const entries = elements.logContainer.querySelectorAll('.log-entry');
        if (entries.length > 20) {
            entries[entries.length - 1].remove();
        }
    }
    
    function updateIdleTimeDisplay() {
        elements.idleTime.textContent = `${userStats.idleTime}s`;
    }
    
    function updateMonitoringStatus(status) {
        elements.monitoringStatus.classList.remove('active', 'inactive', 'neutral');
        elements.monitoringStatus.classList.add(status);
        
        switch(status) {
            case 'active':
                elements.statusText.textContent = 'Active';
                break;
            case 'inactive':
                elements.statusText.textContent = 'Deactive';
                break;
            case 'neutral':
                elements.statusText.textContent = 'Monitoring';
                break;
        }
    }
    
    // ============================================
    // PUBLIC API
    // ============================================
    return {
        startMonitoring: function() {
            if (monitoringActive) return;
            
            monitoringActive = true;
            sessionStartTime = Date.now();
            setupEventDelegation();
            initializeGraph();
            
            updateMonitoringStatus('active');
            updateSystemStatus();
            
            // Initial log
            handleUserEvent('connection', {
                status: 'online',
                timestamp: new Date().toISOString()
            });
            
            console.log('Monitoring started');
        },
        
        stopMonitoring: function() {
            monitoringActive = false;
            
            updateMonitoringStatus('inactive');
            updateSystemStatus();
            
            // Clear all timeouts
            for (let [key, timeoutId] of eventHandlers) {
                clearTimeout(timeoutId);
            }
            eventHandlers.clear();
            
            // Stop graph updates
            if (graphUpdateInterval) {
                clearInterval(graphUpdateInterval);
                graphUpdateInterval = null;
            }
            
            console.log('Monitoring stopped');
        },
        
        clearData: function() {
            eventLog = [];
            scrollCount = 0;
            clickTimes = [];
            sessionStartTime = Date.now();
            
            userStats = {
                clicks: 0,
                scrolls: 0,
                inputs: 0,
                idleTime: 0,
                lastActivity: Date.now()
            };
            
            // Reset displays
            elements.logContainer.innerHTML = '';
            elements.logCount.textContent = '0';
            elements.clickCount.textContent = '0';
            elements.scrollCount.textContent = '0';
            elements.inputCount.textContent = '0';
            elements.idleTime.textContent = '0s';
            
            // Reset patterns
            elements.clickPattern.textContent = 'Analyzing';
            elements.scrollPattern.textContent = 'Analyzing';
            elements.activityRhythm.textContent = 'Analyzing';
            
            // Reset graph
            initializeGraph();
            
            // Clear visualization
            elements.visContainer.innerHTML = '';
            
            // Update all displays
            updatePerformanceMetrics();
            updateSessionAnalytics();
            updateSystemStatus();
            
            console.log('All data cleared');
        }
    };
})();

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const startBtn = document.getElementById('startMonitoring');
    const stopBtn = document.getElementById('stopMonitoring');
    const clearBtn = document.getElementById('clearData');
    
    startBtn.addEventListener('click', function() {
        SurveillanceDashboard.startMonitoring();
        this.disabled = true;
        stopBtn.disabled = false;
    });
    
    stopBtn.addEventListener('click', function() {
        SurveillanceDashboard.stopMonitoring();
        this.disabled = true;
        startBtn.disabled = false;
    });
    
    clearBtn.addEventListener('click', function() {
        SurveillanceDashboard.clearData();
    });
    
    // Start monitoring
    SurveillanceDashboard.startMonitoring();
    startBtn.disabled = true;
    
    console.log('Dashboard initialized');
});