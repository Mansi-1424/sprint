// dashboard.js
// Real-Time Smart Browser Surveillance Dashboard - Advanced JavaScript Implementation

// ============================================
// MODULE PATTERN WITH CLOSURES FOR PRIVACY
// ============================================
const SurveillanceDashboard = (function() {
    // Private variables using closures
    let monitoringActive = false;
    let eventLog = [];
    let scrollDirection = 'none'; // Track scroll direction
    let scrollCount = 0; // Track scroll events
    
    let userStats = {
        clicks: 0,
        scrolls: 0,
        inputs: 0,
        idleTime: 0,
        lastActivity: Date.now()
    };
    
    // Private Maps and WeakMaps for advanced data structures
    const eventMetadata = new Map();
    const userSession = new WeakMap();
    
    // Stock market graph data
    let stockGraphData = [];
    const MAX_GRAPH_POINTS = 20;
    
    // Private DOM element references
    const elements = {
        logContainer: document.getElementById('logContainer'),
        logCount: document.getElementById('logCount'),
        clickCount: document.getElementById('clickCount'),
        scrollCount: document.getElementById('scrollCount'),
        inputCount: document.getElementById('inputCount'),
        idleTime: document.getElementById('idleTime'),
        updateTime: document.getElementById('updateTime'),
        stockGraph: document.getElementById('stockGraph'),
        graphLine: document.getElementById('graphLine'),
        graphArea: document.getElementById('graphArea'),
        visContainer: document.getElementById('visContainer'),
        dsContainer: document.getElementById('dsContainer'),
        asyncContainer: document.getElementById('asyncContainer'),
        featuresContainer: document.getElementById('featuresContainer'),
        testActivityBox: document.getElementById('testActivityBox'),
        testActivityText: document.getElementById('testActivityText'),
        monitoringStatus: document.getElementById('monitoringStatus'),
        statusText: document.getElementById('statusText')
    };
    
    // Private event handlers
    const eventHandlers = new Map();
    
    // Initialize stock graph
    function initializeStockGraph() {
        stockGraphData = [];
        for (let i = 0; i < MAX_GRAPH_POINTS; i++) {
            stockGraphData.push({
                x: i,
                y: 50 + Math.random() * 40 // Random starting values
            });
        }
        updateStockGraph();
    }
    
    // ============================================
    // GENERATOR FUNCTION FOR LOG STREAMING
    // ============================================
    function* logStreamGenerator() {
        let index = 0;
        while (true) {
            if (index < eventLog.length) {
                yield eventLog[index];
                index++;
            } else {
                // Wait for new events
                yield null;
            }
        }
    }
    
    // Create log stream
    const logStream = logStreamGenerator();
    
    // ============================================
    // EVENT DELEGATION FOR EFFICIENT HANDLING
    // ============================================
    function setupEventDelegation() {
        // Use event delegation for document-level events
        document.addEventListener('click', function(event) {
            if (!monitoringActive) return;
            
            let targetDescription = 'Unknown element';
            
            // Check if click is on test activity box
            if (event.target.closest('#testActivityBox')) {
                targetDescription = 'Test Activity Box';
            } else {
                targetDescription = event.target.tagName;
            }
            
            // Process click event
            handleUserEvent('click', {
                target: targetDescription,
                x: event.clientX,
                y: event.clientY,
                timestamp: new Date().toISOString()
            });
        });
        
        // Track scroll with direction
        let lastScrollPosition = window.scrollY;
        document.addEventListener('scroll', function() {
            if (!monitoringActive) return;
            
            const currentScroll = window.scrollY;
            const direction = currentScroll > lastScrollPosition ? 'down' : 'up';
            scrollDirection = direction;
            
            // Throttle scroll events
            if (!eventHandlers.has('scrollThrottle')) {
                eventHandlers.set('scrollThrottle', setTimeout(() => {
                    handleUserEvent('scroll', {
                        direction: direction,
                        position: currentScroll,
                        viewportHeight: window.innerHeight,
                        documentHeight: document.documentElement.scrollHeight,
                        timestamp: new Date().toISOString()
                    });
                    eventHandlers.delete('scrollThrottle');
                }, 200));
            }
            
            lastScrollPosition = currentScroll;
        });
        
        document.addEventListener('input', function(event) {
            if (!monitoringActive) return;
            
            // Debounce input events
            if (eventHandlers.has('inputDebounce')) {
                clearTimeout(eventHandlers.get('inputDebounce'));
            }
            
            const timeoutId = setTimeout(() => {
                handleUserEvent('input', {
                    target: event.target.tagName,
                    valueLength: event.target.value ? event.target.value.length : 0,
                    timestamp: new Date().toISOString()
                });
            }, 500);
            
            eventHandlers.set('inputDebounce', timeoutId);
        });
        
        // Special handlers for test activity box
        elements.testActivityBox.addEventListener('click', function(event) {
            if (!monitoringActive) return;
            
            // Change text when clicked
            elements.testActivityText.textContent = 'Activity detected! Try scrolling or typing.';
            
            // Revert back after 2 seconds
            setTimeout(() => {
                elements.testActivityText.textContent = 'Click here to test activity monitoring';
            }, 2000);
        });
        
        // Make test activity box editable for input testing
        elements.testActivityBox.setAttribute('contenteditable', 'true');
        elements.testActivityBox.addEventListener('input', function() {
            if (!monitoringActive) return;
            
            // Change text when input is detected
            elements.testActivityText.textContent = 'Input detected! Text is being monitored.';
            
            // Revert back after 2 seconds
            setTimeout(() => {
                elements.testActivityText.textContent = 'Click here to test activity monitoring';
            }, 2000);
        });
        
        // Track idle time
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
        
        // Track visibility changes
        document.addEventListener('visibilitychange', function() {
            if (!monitoringActive) return;
            
            const state = document.hidden ? 'hidden' : 'visible';
            handleUserEvent('visibility', {
                state,
                timestamp: new Date().toISOString()
            });
        });
        
        // Track online/offline status
        window.addEventListener('online', function() {
            handleUserEvent('connection', {
                status: 'online',
                timestamp: new Date().toISOString()
            });
        });
        
        window.addEventListener('offline', function() {
            handleUserEvent('connection', {
                status: 'offline',
                timestamp: new Date().toISOString()
            });
        });
    }
    
    // ============================================
    // STOCK MARKET GRAPH FUNCTIONS
    // ============================================
    function updateStockGraph() {
        // Add new data point
        const lastPoint = stockGraphData[stockGraphData.length - 1];
        const newY = Math.max(10, Math.min(90, lastPoint.y + (Math.random() * 20 - 10)));
        
        stockGraphData.push({
            x: stockGraphData.length,
            y: newY
        });
        
        // Keep only last MAX_GRAPH_POINTS
        if (stockGraphData.length > MAX_GRAPH_POINTS) {
            stockGraphData.shift();
        }
        
        // Normalize x values for SVG
        const normalizedData = stockGraphData.map((point, index) => ({
            x: (index / (MAX_GRAPH_POINTS - 1)) * 500,
            y: (1 - point.y / 100) * 150 // Invert y-axis for SVG
        }));
        
        // Build path strings
        let linePath = `M ${normalizedData[0].x} ${normalizedData[0].y}`;
        let areaPath = `M ${normalizedData[0].x} ${normalizedData[0].y}`;
        
        for (let i = 1; i < normalizedData.length; i++) {
            linePath += ` L ${normalizedData[i].x} ${normalizedData[i].y}`;
            areaPath += ` L ${normalizedData[i].x} ${normalizedData[i].y}`;
        }
        
        // Close area path
        areaPath += ` L ${normalizedData[normalizedData.length - 1].x} 150`;
        areaPath += ` L ${normalizedData[0].x} 150 Z`;
        
        // Update SVG paths
        elements.graphLine.setAttribute('d', linePath);
        elements.graphArea.setAttribute('d', areaPath);
        
        // Update points
        updateGraphPoints(normalizedData);
    }
    
    function updateGraphPoints(data) {
        // Remove existing points
        const existingPoints = elements.stockGraph.querySelectorAll('.graph-point');
        existingPoints.forEach(point => point.remove());
        
        // Add new points (only some for visibility)
        for (let i = 0; i < data.length; i += 3) {
            const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            point.setAttribute('class', 'graph-point');
            point.setAttribute('cx', data[i].x);
            point.setAttribute('cy', data[i].y);
            
            // Add tooltip
            const originalY = 100 - (data[i].y / 150 * 100);
            point.setAttribute('data-value', originalY.toFixed(1));
            
            elements.stockGraph.appendChild(point);
        }
    }
    
    // ============================================
    // ASYNC OPERATIONS WITH FETCH AND WEBSOCKETS
    // ============================================
    async function simulateServerCommunication() {
        if (!monitoringActive) return;
        
        try {
            // Mock fetch to simulate server communication
            const mockResponse = {
                status: 'success',
                data: {
                    sessionId: 'sess_' + Date.now(),
                    timestamp: new Date().toISOString(),
                    eventsProcessed: eventLog.length
                }
            };
            
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));
            
            // Update async operations display
            updateAsyncDisplay('fetch', `Mock server sync: ${mockResponse.data.eventsProcessed} events`);
            
            // Simulate WebSocket-like behavior
            simulateWebSocketStream();
            
        } catch (error) {
            console.error('Server communication error:', error);
            updateAsyncDisplay('error', `Server sync failed: ${error.message}`);
        }
    }
    
    function simulateWebSocketStream() {
        // Simulate real-time data stream
        const eventTypes = ['click', 'scroll', 'input', 'visibility', 'connection'];
        const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        
        updateAsyncDisplay('websocket', `WS stream: ${randomEvent} event simulated`);
    }
    
    // ============================================
    // EVENT HANDLING AND DATA PROCESSING
    // ============================================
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
        
        // Create event object with metadata
        const eventId = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const eventObject = {
            id: eventId,
            type,
            data,
            timestamp: new Date().toISOString(),
            processed: false
        };
        
        // Store in event log
        eventLog.push(eventObject);
        
        // Store metadata in Map
        eventMetadata.set(eventId, {
            processedAt: null,
            analyticsTag: `user_${type}`,
            priority: type === 'input' ? 'high' : 'medium'
        });
        
        // Update log display
        updateLogDisplay(eventObject);
        
        // Update visualizations
        updateStockGraph();
        updateRealTimeVisualization(type, data);
        updateDataStructuresDisplay();
        
        // Simulate async server communication periodically
        if (eventLog.length % 5 === 0) {
            simulateServerCommunication();
        }
        
        // Use generator to get next log entry
        const nextLog = logStream.next().value;
        if (nextLog) {
            updateAsyncDisplay('generator', `Log stream: ${nextLog.type} event`);
        }
        
        // Update timestamp
        elements.updateTime.textContent = new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }
    
    // ============================================
    // DISPLAY UPDATES AND VISUALIZATIONS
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
                if (event.data.target === 'Test Activity Box') {
                    eventDetail = `Clicked on Test Activity Box at (${event.data.x}, ${event.data.y})`;
                } else {
                    eventDetail = `Clicked on ${event.data.target} element`;
                }
                break;
            case 'scroll':
                const directionText = event.data.direction === 'up' ? 'Up' : 'Down';
                eventDetail = `Scrolled ${directionText} to ${Math.round(event.data.position)}px`;
                break;
            case 'input':
                eventDetail = `Input detected in ${event.data.target} (${event.data.valueLength} chars)`;
                break;
            case 'visibility':
                eventDetail = `Page visibility: ${event.data.state}`;
                break;
            case 'connection':
                eventDetail = `Network connection: ${event.data.status}`;
                break;
        }
        
        logEntry.innerHTML = `
            <div class="log-time">${time}</div>
            <div class="log-event">
                <strong>${event.type.toUpperCase()}</strong>: ${eventDetail}
            </div>
            <div class="log-detail">${event.id}</div>
        `;
        
        elements.logContainer.prepend(logEntry);
        
        // Limit log display to 20 entries
        const logEntries = elements.logContainer.querySelectorAll('.log-entry');
        if (logEntries.length > 20) {
            logEntries[logEntries.length - 1].remove();
        }
    }
    
    function updateIdleTimeDisplay() {
        elements.idleTime.textContent = `${userStats.idleTime}s`;
    }
    
    function updateRealTimeVisualization(type, data) {
        // Create a new data point
        const point = document.createElement('div');
        point.className = 'data-point';
        
        // Position based on event type
        let left, top;
        
        if (type === 'click' && data.x && data.y) {
            // Scale coordinates to fit visualization container
            left = (data.x / window.innerWidth) * 100;
            top = (data.y / window.innerHeight) * 100;
        } else {
            // Random position for other events
            left = Math.random() * 90;
            top = Math.random() * 90;
        }
        
        point.style.left = `${left}%`;
        point.style.top = `${top}%`;
        
        // Color based on event type
        const colors = {
            click: '#0ea5e9',
            scroll: '#8b5cf6',
            input: '#10b981',
            visibility: '#f59e0b',
            connection: '#ef4444'
        };
        
        point.style.backgroundColor = colors[type] || '#0ea5e9';
        point.style.boxShadow = `0 0 10px ${colors[type] || '#0ea5e9'}`;
        
        // Add data attribute for type
        point.setAttribute('data-type', type);
        
        elements.visContainer.appendChild(point);
        
        // Limit points to 30
        const points = elements.visContainer.querySelectorAll('.data-point');
        if (points.length > 30) {
            points[0].remove();
        }
        
        // Animate the point
        setTimeout(() => {
            point.style.transform = 'scale(1.5)';
            point.style.opacity = '0.7';
        }, 10);
        
        setTimeout(() => {
            point.style.transform = 'scale(1)';
            point.style.opacity = '1';
        }, 300);
    }
    
    function updateDataStructuresDisplay() {
        elements.dsContainer.innerHTML = '';
        
        // Display Map contents
        let mapIndex = 0;
        for (let [key, value] of eventMetadata) {
            if (mapIndex >= 5) break;
            
            const dsItem = document.createElement('div');
            dsItem.className = 'ds-item';
            dsItem.innerHTML = `
                <div class="ds-key">${key.substr(0, 15)}...</div>
                <div class="ds-value">${JSON.stringify(value).substr(0, 20)}...</div>
            `;
            elements.dsContainer.appendChild(dsItem);
            mapIndex++;
        }
    }
    
    function updateAsyncDisplay(type, message) {
        const asyncItem = document.createElement('div');
        asyncItem.className = 'ds-item';
        
        const icon = type === 'fetch' ? '🔁' : type === 'websocket' ? '📡' : type === 'generator' ? '⚡' : '⚠️';
        
        asyncItem.innerHTML = `
            <div class="ds-key">${icon} ${type}</div>
            <div class="ds-value">${message}</div>
        `;
        
        elements.asyncContainer.prepend(asyncItem);
        
        // Limit to 5 items
        const items = elements.asyncContainer.querySelectorAll('.ds-item');
        if (items.length > 5) {
            items[items.length - 1].remove();
        }
    }
    
    function updateFeaturesDisplay() {
        elements.featuresContainer.innerHTML = '';
        
        const features = [
            { key: 'Closures', value: 'Private trackers active' },
            { key: 'Event Delegation', value: 'Document-level listeners' },
            { key: 'Generators', value: 'Log streaming active' },
            { key: 'Maps/WeakMaps', value: `${eventMetadata.size} entries` },
            { key: 'Async/Await', value: 'Server sync enabled' },
            { key: 'Event Loop', value: 'Non-blocking operations' }
        ];
        
        features.forEach(feature => {
            const featureItem = document.createElement('div');
            featureItem.className = 'ds-item';
            featureItem.innerHTML = `
                <div class="ds-key">${feature.key}</div>
                <div class="ds-value">${feature.value}</div>
            `;
            elements.featuresContainer.appendChild(featureItem);
        });
    }
    
    // ============================================
    // MONITORING STATUS MANAGEMENT
    // ============================================
    function updateMonitoringStatus(status) {
        // Remove all status classes
        elements.monitoringStatus.classList.remove('active', 'inactive', 'neutral');
        
        switch(status) {
            case 'active':
                elements.monitoringStatus.classList.add('active');
                elements.statusText.textContent = 'Active';
                break;
            case 'inactive':
                elements.monitoringStatus.classList.add('inactive');
                elements.statusText.textContent = 'Deactive';
                break;
            case 'neutral':
                elements.monitoringStatus.classList.add('neutral');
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
            setupEventDelegation();
            initializeStockGraph();
            
            // Update monitoring status
            updateMonitoringStatus('active');
            
            // Initialize displays
            updateDataStructuresDisplay();
            updateFeaturesDisplay();
            
            // Add initial log entry
            handleUserEvent('connection', {
                status: 'online',
                timestamp: new Date().toISOString()
            });
            
            console.log('Monitoring started');
        },
        
        stopMonitoring: function() {
            monitoringActive = false;
            
            // Update monitoring status
            updateMonitoringStatus('inactive');
            
            // Clear all timeouts
            for (let [key, timeoutId] of eventHandlers) {
                clearTimeout(timeoutId);
            }
            eventHandlers.clear();
            
            console.log('Monitoring stopped');
        },
        
        clearData: function() {
            eventLog = [];
            scrollCount = 0;
            scrollDirection = 'none';
            userStats = {
                clicks: 0,
                scrolls: 0,
                inputs: 0,
                idleTime: 0,
                lastActivity: Date.now()
            };
            eventMetadata.clear();
            
            // Reset stock graph
            initializeStockGraph();
            
            // Reset displays
            elements.logContainer.innerHTML = '';
            elements.logCount.textContent = '0';
            elements.clickCount.textContent = '0';
            elements.scrollCount.textContent = '0';
            elements.inputCount.textContent = '0';
            elements.idleTime.textContent = '0s';
            elements.visContainer.innerHTML = '';
            elements.asyncContainer.innerHTML = '';
            
            // Reset test activity box
            elements.testActivityText.textContent = 'Click here to test activity monitoring';
            
            console.log('All data cleared');
        },
        
        getStats: function() {
            return { ...userStats, eventsLogged: eventLog.length, scrollDirection: scrollDirection };
        },
        
        // Expose for educational purposes
        inspectDataStructures: function() {
            return {
                eventLog: eventLog.slice(-5), // Last 5 events
                userStats: { ...userStats },
                eventMetadataSize: eventMetadata.size,
                scrollDirection: scrollDirection,
                scrollCount: scrollCount
            };
        }
    };
})();

// ============================================
// INITIALIZATION AND EVENT LISTENERS
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Set up control buttons
    document.getElementById('startMonitoring').addEventListener('click', function() {
        SurveillanceDashboard.startMonitoring();
        this.disabled = true;
        document.getElementById('stopMonitoring').disabled = false;
    });
    
    document.getElementById('stopMonitoring').addEventListener('click', function() {
        SurveillanceDashboard.stopMonitoring();
        this.disabled = true;
        document.getElementById('startMonitoring').disabled = false;
    });
    
    document.getElementById('clearData').addEventListener('click', function() {
        SurveillanceDashboard.clearData();
    });
    
    // Initialize with neutral status
    SurveillanceDashboard.startMonitoring();
    document.getElementById('startMonitoring').disabled = true;
    
    // Demonstrate advanced JavaScript features
    console.log('Surveillance Dashboard Loaded');
    console.log('Available public methods:', Object.keys(SurveillanceDashboard));
    
    // Example of using the exposed API
    setTimeout(() => {
        const stats = SurveillanceDashboard.getStats();
        console.log('Current stats:', stats);
    }, 3000);
});