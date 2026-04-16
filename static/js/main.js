document.addEventListener("DOMContentLoaded", () => {
    // 1. Terminal Typing Effect
    const terminalElement = document.getElementById("terminal-text");
    const fullText = "Initialising OpenCV... Loading Behaviour Detection Model... 8 Cameras Online";
    let i = 0;
    
    const typeInterval = setInterval(() => {
        terminalElement.textContent = fullText.slice(0, i);
        i++;
        if (i > fullText.length) clearInterval(typeInterval);
    }, 50);

    // 2. Animate Confidence Bars
    setTimeout(() => {
        document.getElementById('conf-bar-1').style.width = '92.4%';
        document.getElementById('conf-bar-2').style.width = '88.1%';
        document.getElementById('conf-bar-3').style.width = '99.2%';
    }, 500);

    // 3. Render Bar Chart (Analytics)
    const chartData = [
        { day: 'MON', primary: 40, error: 10 },
        { day: 'TUE', primary: 55, error: 15 },
        { day: 'WED', primary: 35, error: 45 },
        { day: 'THU', primary: 70, error: 20 },
        { day: 'FRI', primary: 45, error: 30 },
        { day: 'SAT', primary: 85, error: 50 },
        { day: 'SUN', primary: 60, error: 10 },
    ];
    
    const chartContainer = document.getElementById('bar-chart-container');
    chartData.forEach((item, index) => {
        const column = `
            <div class="flex-1 flex flex-col justify-end gap-1 group relative h-full pb-8">
                <div class="w-full bg-primary-container/20 border-t-2 border-primary-container transition-all duration-1000 ease-out" style="height: 0%" id="chart-prim-${index}"></div>
                <div class="w-full bg-error/20 border-t-2 border-error transition-all duration-1000 ease-out" style="height: 0%" id="chart-err-${index}"></div>
                <span class="absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] font-mono text-outline">${item.day}</span>
            </div>
        `;
        chartContainer.insertAdjacentHTML('beforeend', column);
        
        // Trigger animations
        setTimeout(() => {
            document.getElementById(`chart-prim-${index}`).style.height = `${item.primary}%`;
            document.getElementById(`chart-err-${index}`).style.height = `${item.error}%`;
        }, 300 + (index * 100));
    });

    // 4. Fetch API Data (Polling)
    async function fetchDashboardData() {
        try {
            const response = await fetch('/api/feed');
            const data = await response.json();
            
            updateCameraGrid(data.frames);
            updateAuditLog(data.logs);
            feather.replace(); // Re-initialize icons for newly injected HTML
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }

    // 5. Render Camera Feeds
    function updateCameraGrid(frames) {
        const grid = document.getElementById('camera-grid');
        grid.innerHTML = ''; 

        frames.forEach(frame => {
            const isAlert = frame.isAlert;
            
            let alertBox = '';
            let alertOverlay = '';
            let statusBadge = '';
            
            if (isAlert) {
                alertOverlay = '<div class="absolute inset-0 bg-primary-container/10 pointer-events-none"></div>';
                statusBadge = `<span class="bg-primary-container text-on-primary-container font-bold px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase">${frame.cameraId}</span>`;
                alertBox = `
                    <div class="absolute bottom-4 left-4 right-4 bg-black/90 p-3 border border-primary-container/50 animate-[slideUp_0.3s_ease-out]">
                        <div class="flex justify-between items-center">
                            <div>
                                <span class="text-primary-container font-headline text-xs font-bold uppercase block">Alert: ${frame.type}</span>
                                <span class="text-white/60 font-mono text-[10px]">Confidence: ${Math.floor(frame.confidence * 100)}%</span>
                            </div>
                            <i data-feather="alert-triangle" class="text-primary-container w-5 h-5"></i>
                        </div>
                    </div>
                `;
            } else {
                statusBadge = `
                    <span class="bg-black/60 text-primary-container px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase">${frame.cameraId}</span>
                    <span class="bg-green-500/20 text-green-500 px-2 py-0.5 font-mono text-[10px] border border-green-500/30 uppercase">Live</span>
                `;
            }

            const cardStyle = isAlert ? 'border-primary-container/40' : '';
            const imgStyle = isAlert ? 'opacity-80 grayscale-0' : 'opacity-60 grayscale group-hover:grayscale-0';

            const card = `
                <div class="bg-surface-container-low aspect-video relative group overflow-hidden ghost-border ${cardStyle}">
                    <img class="w-full h-full object-cover transition-all duration-500 ${imgStyle}" src="${frame.imageUrl}" alt="${frame.cameraId}" />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                    ${alertOverlay}
                    <div class="absolute top-3 left-3 flex gap-2">
                        ${statusBadge}
                    </div>
                    ${alertBox}
                </div>
            `;
            grid.insertAdjacentHTML('beforeend', card);
        });
    }

    // 6. Render Audit Log
    function updateAuditLog(logs) {
        const tbody = document.getElementById('audit-body');
        tbody.innerHTML = '';

        logs.forEach(log => {
            let statusStyle = 'bg-surface-container-highest text-outline border-transparent';
            if (log.status === 'High Risk') statusStyle = 'bg-error-container/30 text-error border-error/20';
            if (log.status === 'Verified') statusStyle = 'bg-green-500/10 text-green-500 border-green-500/20';

            const row = `
                <tr class="hover:bg-primary-container/5 transition-colors">
                    <td class="p-4 font-mono text-xs text-white">${log.timestamp}</td>
                    <td class="p-4 font-mono text-xs text-primary-container">${log.cameraId}</td>
                    <td class="p-4 font-sans text-xs">${log.type}</td>
                    <td class="p-4 font-mono text-xs text-[#e9c400]">${log.confidence}</td>
                    <td class="p-4 text-right">
                        <span class="px-2 py-0.5 font-mono text-[10px] uppercase border ${statusStyle}">
                            ${log.status}
                        </span>
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', row);
        });
    }

    // Initialize
    fetchDashboardData();
    setInterval(fetchDashboardData, 5000);
});