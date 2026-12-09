import {motionPreference,drift,changes,prefs} from '../preferences.js';
// The camera transfer is baked once. This pass only shades the moving disk.
const vertexSource = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

let sourcePromise;
function loadSources() {
    if (!sourcePromise) {
        const shader = fetch(new URL('./accretion.frag', import.meta.url)).then(response => {
            if (!response.ok) throw new Error('Shader resource unavailable');
            return response.text();
        });
        function loadImage(name) {
            const image = new Image();
            image.src = new URL('../../assets/cosmos/' + name, import.meta.url).href;
            return image.decode().then(() => image);
        }
        sourcePromise = Promise.all([shader, loadImage('transfer.png'), loadImage('scatter.png')]).catch(error => {
            sourcePromise = null;
            throw error;
        });
    }
    return sourcePromise;
}
function createPipeline(gl, source, atlas, scatter) {
    const program = gl.createProgram();
    const textures = [];
    const shaders = [];
    function release() {
        for (const shader of shaders) gl.deleteShader(shader);
        gl.deleteProgram(program);
        for (const texture of textures) gl.deleteTexture(texture);
    }
    try {
        for (const [type, code] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, source]]) {
            const shader = gl.createShader(type);
            shaders.push(shader);
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        for (const [name, image] of [['transfer', atlas], ['scatter', scatter]]) {
            const texture = gl.createTexture();
            const unit = textures.length;
            textures.push(texture);
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
            for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            gl.uniform1i(gl.getUniformLocation(program, name), unit);
        }
        const [resolution, time, energy, detail, gesture, surge] = ['resolution','time','energy','detail','gesture','surge'].map(name => gl.getUniformLocation(program,name));
        return {release, draw(width, height, phase, intensity, level, point, pulse) {
            gl.viewport(0,0,width,height);
            gl.uniform2f(resolution,width,height);
            gl.uniform1f(time,phase);
            gl.uniform1f(energy,intensity);
            gl.uniform1i(detail,level);
            gl.uniform3fv(gesture, point);
            gl.uniform1f(surge,pulse);
            gl.drawArrays(gl.TRIANGLES,0,3);
        }};
    } catch (error) {
        release();
        throw error;
    }
}

const levels = [
    {name:'low', scale:.64, limit:560, gap:1000/30-1},
    {name:'balanced', scale:1, limit:900, gap:0},
    {name:'high', scale:1.55, limit:1290, gap:0}
];

export function mountCosmos(stage, readClock) {
    const canvas = stage.querySelector('canvas');
    const reduced = motionPreference;
    const events = new AbortController();
    const options = {signal:events.signal};
    let gl = null, pipeline = null, inflight = false, disposed = false, failed = false;
    let visible = false, lost = false, frame = 0, level = 1, elapsed = 2.4;
    let previousRAF = 0, previousDraw = 0, sampleMs = 0, sampleCount = 0, stableSince = 0;
    let lastSize = [0,0], current = readClock();
    let presented = false, firstFence = null, revealFrame = 0;
    const unpresent = () => {
        cancelAnimationFrame(revealFrame);
        revealFrame = 0;
        if (firstFence && gl && !gl.isContextLost()) gl.deleteSync(firstFence);
        firstFence = null;
        presented = false;
        stage.dataset.renderer = 'fallback';
        stage.dataset.quality = 'fallback';
    };
    let pointer = [0,0], contact = -Infinity, burst = -Infinity, pointerId = null;
    const touchTime = 560, impulseTime = 690;
    const fade = (start, duration, now) => Math.max(0, 1-(now-start)/duration);
    const transient = now => fade(contact,touchTime,now)>0 || fade(burst,impulseTime,now)>0;


    function stop() {
        cancelAnimationFrame(frame);
        frame = previousRAF = previousDraw = sampleMs = sampleCount = 0;
        stage.dataset.loop = 'stopped';
    }
    function dimensions() {
        const box = stage.getBoundingClientRect();
        const q = levels[level];
        const dpr = Math.min(devicePixelRatio || 1, q.scale, q.limit / Math.max(1,box.width));
        lastSize = [Math.max(1,Math.round(box.width*dpr)), Math.max(1,Math.round(box.height*dpr))];
        if (canvas.width === lastSize[0] && canvas.height === lastSize[1]) return;
        // A resize invalidates the default framebuffer. Keep the poster on top
        // until the replacement buffer has reached the same GPU readiness gate.
        unpresent();
        canvas.width = lastSize[0];
        canvas.height = lastSize[1];
    }
    function allowed() {
        return !disposed && visible && !document.hidden && !reduced.matches && !lost && !failed;
    }
    function draw(now = performance.now()) {
        if (!pipeline || !allowed()) return;
        const progress = 1 - current.remaining/current.duration;
        const finalIntensity = current.running ? Math.max(0,1-current.remaining/10) : 0;
        const strength = fade(contact,touchTime,now);
        const pulse = fade(burst,impulseTime,now);
        pipeline.draw(...lastSize, elapsed, progress*.28 + finalIntensity*.72, level,
            [...pointer, strength*strength], Math.sin(pulse*Math.PI)*pulse);
        if (!presented && !firstFence) {
            firstFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
            if (!firstFence) {
                failed = true;
                stop();
                return;
            }
            gl.flush();
            revealFrame = requestAnimationFrame(reveal);
        }
    }

    function reveal() {
        revealFrame = 0;
        if (!allowed() || !firstFence) { unpresent(); return; }
        const ready = gl.clientWaitSync(firstFence,0,0);
        if (ready === gl.TIMEOUT_EXPIRED) {
            revealFrame = requestAnimationFrame(reveal);
            return;
        }
        gl.deleteSync(firstFence);
        firstFence = null;
        if (ready === gl.WAIT_FAILED) {
            failed = true;
            unpresent();
            stop();
            return;
        }
        presented = true;
        stage.dataset.renderer = 'webgl2';
        stage.dataset.quality = levels[level].name;
    }
    function downgradeOrUpgrade(now) {
        if (sampleCount < 60 || now-stableSince < 3500) return;
        const mean = sampleMs/sampleCount;
        const next = mean > 27 ? Math.max(0,level-1) : mean < 18.5 ? Math.min(2,level+1) : level;
        sampleMs = sampleCount = 0;
        if (next === level) return;
        level = next;
        stableSince = now;
        if (presented) stage.dataset.quality = levels[level].name;
        dimensions();
    }
    function step(now) {
        frame = 0;
        if (!allowed() || !pipeline) { stop(); return; }
        if (!drift() && !transient(now)) { draw(now); stop(); return; }
        if (previousRAF) {
            sampleMs += Math.min(160,now-previousRAF);
            sampleCount++;
            downgradeOrUpgrade(now);
        }
        previousRAF = now;
        const gap=current.running || transient(now)?levels[level].gap:Math.max(32,levels[level].gap);
        if (!previousDraw || now-previousDraw >= gap) {
            if (previousDraw && drift()) elapsed += Math.min(.13,(now-previousDraw)/1000)*(current.running?1:.54)*prefs.intensity/70;
            previousDraw = now;
            draw(now);
        }
        if (allowed()) frame = requestAnimationFrame(step);
    }
    function sync(force = false) {
        if (!allowed()) {
            stop();
            if (reduced.matches || lost || failed || firstFence) unpresent();
            return;
        }
        if (!pipeline) {void prepare(); return;}
        if (!drift() && !transient(performance.now())) {
            stop();
            if (force) draw();
        } else if (!frame) {
            stableSince = performance.now();
            draw();
            if (allowed()) {
                stage.dataset.loop = 'active';
                frame = requestAnimationFrame(step);
            }
        } else if (force) draw();
    }
    async function prepare() {
        if (inflight || !allowed() || pipeline) return;
        inflight = true;
        try {
            const [source, atlas, scatter] = await loadSources();
            if (!allowed()) return;
            gl ??= canvas.getContext('webgl2',{alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power', preserveDrawingBuffer:true});
            if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < atlas.width) {failed = true; return;}
            pipeline = createPipeline(gl,source,atlas,scatter);
            level = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? 1 : 0;
            dimensions();
        } catch { failed = true; }
        finally { inflight = false; if (!disposed) sync(true); }
    }
    function resize() {
        if (pipeline && allowed()) {dimensions(); draw();}
    }
    canvas.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        lost = true;
        pipeline = null;
        sync();
    },options);
    canvas.addEventListener('webglcontextrestored', () => {
        if (disposed) return;
        lost = failed = false;
        sync(true);
    },options);
    const touchArea=stage.parentElement ?? stage;
    function displace(event) {
        const bounds=stage.getBoundingClientRect();
        pointer=[((event.clientX-bounds.left)/bounds.width-.5)*2.37,
            (.5-(event.clientY-bounds.top)/bounds.height)*2.37];
        contact=performance.now();
        sync();
    }
    touchArea.addEventListener('pointerdown',event=>{
        if(!event.isPrimary || !allowed() || !pipeline) return;
        pointerId=event.pointerId;
        touchArea.setPointerCapture(pointerId);
        displace(event);
    },{...options,passive:true});
    touchArea.addEventListener('pointermove',event=>{
        if(event.pointerId===pointerId && allowed() && pipeline) displace(event);
    },{...options,passive:true});
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
        touchArea.addEventListener(event,event=>{if(event.pointerId===pointerId) pointerId=null;},options);
    }
    document.addEventListener('visibilitychange', () => sync(true), options);
    changes.addEventListener('change', () => sync(true), options);
    const sizing = new ResizeObserver(resize);
    sizing.observe(stage);
    const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync(true);
    });
    intersection.observe(stage);
    return {
        impulse(event) {
            if (event === 'pause' || event === 'reset') { contact = burst = -Infinity; return; }
            if (!['start','resume','complete'].includes(event) || !pipeline || !allowed()) return;
            burst = performance.now();
        },
        update(state) {
            const changed = current.running !== state.running || current.remaining !== state.remaining || current.duration !== state.duration;
            current = state;
            if (changed) sync(true);
        },
        dispose() {
            disposed = true;
            stop();
            unpresent();
            events.abort();
            intersection.disconnect();
            sizing.disconnect();
            pipeline?.release();
            if (gl && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext();
            pipeline = gl = null;
            stage.dataset.renderer = 'disposed';
        }
    };
}
