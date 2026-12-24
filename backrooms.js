(() => {
    const room = document.querySelector('.backrooms-room');
    if (!room) return;

    const canvas = room.querySelector('.backrooms-room__drawing');
    const context = canvas.getContext('2d');
    const spark = room.querySelector('.backrooms-spark');
    const status = document.getElementById('backrooms-status');
    const motionButton = document.getElementById('backrooms-motion');
    const resetButton = document.getElementById('backrooms-reset');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const palette = { corina: '#ffd600', skydive: '#4195de', codex: '#e86f9a' };
    const points = [...room.querySelectorAll('.backrooms-point')].map((button, index) => {
        const x = Number(button.dataset.x);
        const y = Number(button.dataset.y);
        return {
            button,
            name: button.dataset.point,
            color: palette[button.dataset.point],
            startX: x,
            startY: y,
            anchorX: x,
            anchorY: y,
            x,
            y,
            phase: index * 2.3,
            dragging: false,
            pointerId: null,
            moved: false,
            history: []
        };
    });

    let paused = false;
    let elapsed = 0;
    let lastTime = 0;
    let frameId = null;
    let sparkVisible = false;
    let roomWidth = 1;
    let roomHeight = 1;

    const clamp = (value) => Math.max(.10, Math.min(.90, value));
    const canDrift = () => !paused && !motionPreference.matches && !document.hidden;
    const offset = (point) => canDrift() ? {
        x: Math.sin(elapsed * .47 + point.phase) * .016,
        y: Math.cos(elapsed * .36 + point.phase * 1.3) * .018
    } : { x: 0, y: 0 };

    function drawTrail(point) {
        const trail = point.history;
        if (trail.length < 2) return;
        context.strokeStyle = point.color;
        context.lineWidth = 1.6;
        context.lineCap = 'round';
        for (let index = 1; index < trail.length; index += 1) {
            context.globalAlpha = .04 + .42 * index / trail.length;
            context.beginPath();
            context.moveTo(trail[index - 1].x * roomWidth, trail[index - 1].y * roomHeight);
            context.lineTo(trail[index].x * roomWidth, trail[index].y * roomHeight);
            context.stroke();
        }
        context.globalAlpha = 1;
    }

    function drawConnections() {
        context.save();
        context.strokeStyle = 'rgba(214, 228, 244, .25)';
        context.lineWidth = 1;
        context.setLineDash([2, 9]);
        context.beginPath();
        points.forEach((point, index) => {
            const x = point.x * roomWidth;
            const y = point.y * roomHeight;
            if (index === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
        });
        context.closePath();
        context.stroke();
        context.restore();
    }

    function updateSpark() {
        let nearest = null;
        for (let first = 0; first < points.length; first += 1) {
            for (let second = first + 1; second < points.length; second += 1) {
                const a = points[first];
                const b = points[second];
                const distance = Math.hypot((a.x - b.x) * roomWidth, (a.y - b.y) * roomHeight);
                if (!nearest || distance < nearest.distance) nearest = { a, b, distance };
            }
        }
        const limit = sparkVisible ? 102 : 82;
        const near = nearest && nearest.distance < limit;
        spark.hidden = !near;
        if (near) {
            spark.style.left = `${(nearest.a.x + nearest.b.x) * 50}%`;
            spark.style.top = `${(nearest.a.y + nearest.b.y) * 50}%`;
        }
        if (near && !sparkVisible) {
            status.textContent = 'A fourth light. Maybe that is the part we make together.';
        }
        sparkVisible = Boolean(near);
    }

    function paint(recordTrail = true) {
        context.clearRect(0, 0, roomWidth, roomHeight);
        for (const point of points) {
            const drift = point.dragging ? { x: 0, y: 0 } : offset(point);
            point.x = clamp(point.anchorX + drift.x);
            point.y = clamp(point.anchorY + drift.y);
            point.button.style.setProperty('--point-x', `${point.x * 100}%`);
            point.button.style.setProperty('--point-y', `${point.y * 100}%`);
            const last = point.history.at(-1);
            if (recordTrail && (!last || Math.hypot((point.x - last.x) * roomWidth, (point.y - last.y) * roomHeight) > 2)) {
                point.history.push({ x: point.x, y: point.y });
                if (point.history.length > 130) point.history.shift();
            }
            drawTrail(point);
        }
        drawConnections();
        updateSpark();
    }

    function stopLoop() {
        if (frameId !== null) cancelAnimationFrame(frameId);
        frameId = null;
        lastTime = 0;
    }

    function step(time) {
        frameId = null;
        if (!canDrift()) return;
        if (lastTime) elapsed += Math.min((time - lastTime) / 1000, .05);
        lastTime = time;
        paint();
        frameId = requestAnimationFrame(step);
    }

    function startLoop() {
        if (frameId === null && canDrift()) frameId = requestAnimationFrame(step);
    }

    function resize() {
        const bounds = room.getBoundingClientRect();
        roomWidth = bounds.width;
        roomHeight = bounds.height;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(roomWidth * ratio);
        canvas.height = Math.round(roomHeight * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        paint(false);
    }

    function movePoint(point, x, y) {
        const drift = point.dragging ? { x: 0, y: 0 } : offset(point);
        point.anchorX = clamp(x) - drift.x;
        point.anchorY = clamp(y) - drift.y;
        paint();
    }

    function moveFromPointer(point, event) {
        const bounds = room.getBoundingClientRect();
        movePoint(point, (event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
    }

    for (const point of points) {
        const { button } = point;
        button.addEventListener('pointerdown', (event) => {
            if (event.button !== 0 && event.pointerType === 'mouse') return;
            point.dragging = true;
            point.pointerId = event.pointerId;
            point.moved = false;
            button.classList.add('is-dragging');
            button.setPointerCapture(event.pointerId);
            moveFromPointer(point, event);
        });
        button.addEventListener('pointermove', (event) => {
            if (!point.dragging || event.pointerId !== point.pointerId) return;
            point.moved = true;
            moveFromPointer(point, event);
        });
        const endDrag = (event) => {
            if (!point.dragging || event.pointerId !== point.pointerId) return;
            point.dragging = false;
            point.pointerId = null;
            button.classList.remove('is-dragging');
            const drift = offset(point);
            point.anchorX = point.x - drift.x;
            point.anchorY = point.y - drift.y;
            paint();
        };
        button.addEventListener('pointerup', endDrag);
        button.addEventListener('pointercancel', endDrag);
        button.addEventListener('click', () => {
            if (point.moved) {
                point.moved = false;
                return;
            }
            status.textContent = `${button.querySelector('.backrooms-point__name').textContent}'s light is ready to move.`;
        });
        button.addEventListener('keydown', (event) => {
            const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const direction = directions[event.key];
            if (!direction) return;
            event.preventDefault();
            const distance = event.shiftKey ? .06 : .025;
            movePoint(point, point.x + direction[0] * distance, point.y + direction[1] * distance);
            status.textContent = `Moved ${button.querySelector('.backrooms-point__name').textContent}'s light.`;
        });
    }

    motionButton.addEventListener('click', () => {
        if (!paused) {
            for (const point of points) {
                point.anchorX = point.x;
                point.anchorY = point.y;
            }
        }
        paused = !paused;
        motionButton.setAttribute('aria-pressed', String(paused));
        motionButton.textContent = paused ? 'Let them drift' : 'Pause drift';
        status.textContent = paused ? 'The lights are resting.' : 'The lights are wandering again.';
        if (paused) stopLoop();
        else startLoop();
        paint(false);
    });

    resetButton.addEventListener('click', () => {
        elapsed = 0;
        for (const point of points) {
            point.anchorX = point.startX;
            point.anchorY = point.startY;
            point.history = [];
        }
        sparkVisible = false;
        status.textContent = 'The room begins again.';
        paint();
    });

    motionPreference.addEventListener('change', () => {
        if (motionPreference.matches) {
            for (const point of points) {
                point.anchorX = point.x;
                point.anchorY = point.y;
            }
            stopLoop();
            status.textContent = 'Motion is off. You can still move the lights.';
        } else {
            startLoop();
        }
        paint(false);
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else startLoop();
    });
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(room);
    else window.addEventListener('resize', resize);

    resize();
    if (motionPreference.matches) status.textContent = 'Motion is off. You can still move the lights.';
    startLoop();
})();
