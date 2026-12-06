#version 300 es
precision highp float;
precision highp int;
uniform sampler2D transfer;
uniform sampler2D scatter;
uniform vec2 resolution;
uniform float time;
uniform float energy;
uniform vec3 gesture;
uniform float surge;
uniform int detail;
out vec4 color;

uint mixBits(uint n) {
    n ^= n >> 16u;
    n *= 0x7feb352du;
    n ^= n >> 15u;
    n *= 0x846ca68bu;
    return n ^ (n >> 16u);
}
float randomCell(vec2 p) {
    uvec2 cell = uvec2(ivec2(floor(p)));
    return float(mixBits(cell.x ^ mixBits(cell.y + 17u))) / 4294967295.0;
}
float noiseField(vec2 p) {
    vec2 grid = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(randomCell(grid),randomCell(grid + vec2(1,0)),f.x),
               mix(randomCell(grid + vec2(0,1)),randomCell(grid+1.0),f.x),f.y);
}
float turbulence(vec2 p) {
    float n = noiseField(p)*.58 + noiseField(p*2.08+4.0)*.27;
    if (detail > 0) n += noiseField(p*4.25-9.2)*.12;
    if (detail > 1) n += noiseField(p*8.6+7.0)*.06;
    return n;
}
float stars(vec2 p, float scale, float threshold) {
    vec2 q = p*scale;
    vec2 cell = floor(q);
    float h = randomCell(cell);
    vec2 center = .25 + .5*vec2(randomCell(cell+52.0),randomCell(cell-41.0));
    vec2 distanceToStar = fract(q)-center;
    float brightness = smoothstep(threshold, 1.0, h);
    return brightness * exp(-dot(distanceToStar,distanceToStar)*mix(480.0,115.0,brightness));
}
vec3 sky(vec2 p) {
    float dust = turbulence(p*vec2(3.0,5.0)+vec2(11.0,4.0));
    float sweep = exp(-2.2*abs(p.y+.32*p.x-.24)) * smoothstep(.34,.83,dust);
    float s = stars(p+2.11,37.0,.892);
    if (detail > 0) s += stars(p-.81,71.0,.961)*.48;
    vec3 bg = vec3(.012,.017,.024) + vec3(.069,.089,.119)*sweep;
    return bg + vec3(.69,.75,.80)*s;
}
// Plasma blades follow disk radius and orbital longitude; phase speed falls
// with radius. Longitude is represented as a unit vector to avoid a texture seam.
vec3 plasma(vec3 field) {
    float r = 3.0 + 10.8*clamp((field.r*255.0-1.0)/254.0,0.0,1.0);
    vec2 orbit = normalize(field.gb*2.0-1.0+vec2(.0001));
    float azimuth = atan(orbit.y,orbit.x);
    float spin = time * .29 / pow(r/3.0,1.5);
    float angle = azimuth-spin;
    vec2 air = vec2(cos(angle),sin(angle));
    float broad = turbulence(vec2(r*1.27 + air.x*.64, air.y*2.4 + air.x*1.52));
    float fine = turbulence(vec2(r*6.4 + air.y*1.23 + broad*3.1, air.x*2.3-air.y*.5));
    float shear = sin(angle*3.0 + r*.69 + broad*3.5);
    float streak = r*17.0 + 5.2*broad + 3.4*fine + 2.2*shear + air.x*3.6;
    float grain = turbulence(vec2(streak, air.x*8.0 + air.y*5.0));
    float filament = smoothstep(.39,.76,grain);
    float mottling = detail == 0 ? .5 : noiseField(vec2(streak*5.0,air.x*45.+air.y*27.));
    float spark = smoothstep(.79,.95,mottling) * smoothstep(.4,.8,grain);
    float strands = mix(.25,1.24,broad) * mix(.4,1.12,fine) + .38*filament + .15*mottling + .33*spark;
    float inner = smoothstep(3.0,3.54,r);
    float fade = 1.0-smoothstep(7.5,13.8,r);
    float heat = strands * inner * fade * pow(3.3/r,1.15);
    float towards = (1.0-.52*orbit.x);
    float emission = heat * towards*towards * (1.65 + energy*.6);
    vec3 cold = vec3(.68,.21,.058);
    vec3 hot = vec3(1.0,.77,.49);
    vec3 chroma = mix(cold, hot, smoothstep(.03,1.0,emission));
    chroma = mix(chroma, vec3(1.0,.96,.89),smoothstep(.85,1.6,emission));
    return chroma * (1.0-exp(-emission*2.15));
}
vec3 stellarCompanion(vec2 p) {
    vec2 local = (p - vec2(-1.48,.46))/.035;
    float radius = length(local);
    float corona = exp(-radius*1.55)*.9 + .09*exp(-radius*.45);
    if(radius >= 1.0) return vec3(.84,.59,.37)*corona;
    float z = sqrt(max(0.0, 1.0-dot(local,local)));
    float convective = turbulence(local * 4.0 + vec2(time*.22, z*3.0));
    float limb = smoothstep(1.0-.08,1.0,1.0-radius+.94);
    return vec3(1.0,.80,.55)*(.42 + .48*z + .28*convective)*limb + vec3(.96,.63,.36)*corona;
}
// Layered Doppler-like contrast ties the near disk to its much thinner far image.
// A second, shallow orbit is displaced toward the photon sphere rather than scaled from the UI.
vec3 accretionSheet(vec2 p) {
    vec2 plane = mat2(.932,-.363,.363,.932)*p;
    const float inclination=.31;
    vec2 disc=vec2(plane.x,(plane.y+(.076*sin(plane.x*3.1)))/inclination);
    float r=length(disc);
    float a=atan(disc.y,disc.x);
    float shadow=length(p);
    if (r < .65 || r > 1.64 || shadow < .675) return vec3(0);
    float foreground=1.-smoothstep(-.075,.035,plane.y);
    float trail=a-time*.76/pow(r,1.43);
    vec2 tangent=vec2(cos(trail),sin(trail));
    float whirl=turbulence(vec2(r*9.6,tangent.y*3.8+tangent.x*3.8));
    float drift=turbulence(vec2(r*24.+3.7*whirl,tangent.x*8.6-tangent.y*1.7));
    float ribbons=pow(.5+.5*cos(r*170.+7.*whirl+3.1*drift),5.);
    float luminosity=smoothstep(.62,.85,r)*(1.-smoothstep(1.02,1.61,r));
    float directional=.33+.73*pow(max(0.,-.76*cos(a)+.32*sin(a)),2.);
    float turbulenceMask=.21+.63*whirl+.6*ribbons*drift;
    float occlusion=smoothstep(.678,.81,shadow);
    float emission=luminosity*directional*turbulenceMask*mix(.36,1.45,foreground)*occlusion;
    vec3 color=mix(vec3(.91,.32,.075),vec3(1.,.80,.54),smoothstep(.2,.73,emission));
    return color*emission*(.84+.37*energy);
}
vec3 photonVeil(vec2 p) {
    float r = length(p);
    if (r < .55 || r > 1.11) return vec3(0);
    float a = atan(p.y,p.x);
    float streamPhase = a-time*.23/pow(max(.69,r),1.5);
    vec2 swirl = vec2(cos(streamPhase),sin(streamPhase));
    float twist = turbulence(swirl*3.1 + r*4.0);
    float filaments = turbulence(swirl*7.0 + vec2(r*28.0+twist*4.0,cos(a*3.0)*2.0));
    // The compressed far image and swept near side have different apparent widths.
    float nearSide = smoothstep(.0,.85,.5-.5*sin(a+.24));
    float layer = r - (.702 + .047*sin(a*2.0 + .48) + .056*nearSide + .017*sin(a*3.0+1.5));
    float streaks = pow(max(.0,.51+.49*sin(layer*168.0+9.0*twist+filaments*3.0)),4.0);
    float arcLight = .36 + .77*pow(.5+.5*cos(a-2.25),5.0) + .82*pow(.5+.5*cos(a+.95),7.0);
    float broken = smoothstep(.34,.79,filaments) * (.28+.72*twist);
    float strike = pow(.5+.5*sin(a*7.0 - 8.0*twist + time*.24),9.0);
    float crest = .014*sin(a*6.0 + twist*6.0) + .023*filaments;
    float core = exp(-abs(layer+.012+crest)*83.0) * (.13+1.55*broken + strike*.43);
    float farImage=exp(-abs(layer+.043+.006*sin(a*4.))*167.)*(1.-nearSide)*(.15+.80*twist);
    float arcs = exp(-abs(layer)*mix(38.0,18.0,nearSide)) * (.04+1.65*broken*streaks);
    float corona = exp(-abs(layer)*12.0) * (.2+.53*broken) * (.60+.40*twist);
    float phase = .66+.34*cos(a+.53);
    vec3 hot = mix(vec3(.30,.49,.79),vec3(1.,.52,.17),smoothstep(.15,.83,phase));
    vec3 rimLight = mix(hot, vec3(1.,.94,.76),smoothstep(.18,.65,core));
    float dust = 0.0;
    if (detail > 0) {
        vec2 grains = swirl * (23.0+r*22.0) + vec2(3.0,-11.0);
        dust = stars(grains,1.0,.965) * smoothstep(.022,.066,abs(layer)) *
            exp(-abs(layer)*9.0) * (.14+.52*nearSide);
    }
    return (hot*(arcs+corona) + rimLight*(core*1.54+dust+farImage*.68)) * arcLight * (1.3+energy*.73+surge*.45);
}

void main() {
    vec2 frame = (gl_FragCoord.xy-.5*resolution) * (2.37/min(resolution.x,resolution.y));
    vec2 d = frame-gesture.xy;
    float liquidity=gesture.z*.48*exp(-dot(d,d)*6.9);
    vec2 p=frame-d*liquidity+vec2(-d.y,d.x)*liquidity*.29;
    p *= 1.0 + .075*surge;
    float r = length(p);
    vec2 tilted = mat2(.965,-.26,.26,.965)*p;
    vec2 uv = vec2(.5+tilted.x*.319,.485-tilted.y*.638-.043*tilted.x*tilted.x);
    vec4 field = texture(transfer,clamp(uv,0.0,1.0));
    vec2 warped = p + p/max(.19,r*r)*.112;
    float outsideShadow = smoothstep(.49,.70,r);
    vec3 bg = sky(warped)*outsideShadow;
    // A very broad optical halo and a restrained photon rim soften the
    // discontinuity between the shadow and the lensed far side of the disk.
    float ring = exp(-abs(r-.731)*27.0);
    float warmHalo = exp(-abs(p.y-.12*p.x)*4.6) * exp(-abs(p.x)*1.12);
    bg += vec3(.095,.052,.025)*(ring + warmHalo*.55) * outsideShadow;
    bool inside = all(greaterThan(uv,vec2(0))) && all(lessThan(uv,vec2(1)));
    vec3 light = (bg + stellarCompanion((p-vec2(.03,-.21))*1.68))*smoothstep(.42,.64,r);
    if (inside) {
        if (field.a > .001) {
            float occultation = smoothstep(.475,.674,r+.026*tilted.y);
            float front = 1.0-smoothstep(-.13,.14,tilted.y);
            float wrap = occultation * mix(.48,.97,front);
            vec3 material = plasma(field.rgb/field.a);
            light = mix(light, material*(.92+.19*front)+bg*.45,field.a*wrap);
        }
        float halo = texture(scatter,uv).r;
        float margin = smoothstep(0.,.1,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
        light += vec3(.35,.18,.09)*halo*margin*(1.+energy*.3)*smoothstep(.57,.84,r);
    }
    light += accretionSheet(p) + photonVeil(p);
    // Warm forward glare and a fainter blue specular lobe follow the optical center.
    vec2 flare = p-vec2(-.64,-.25);
    float needle = exp(-abs(flare.y+.25*flare.x)*158.0-abs(flare.x)*9.1);
    float glint = exp(-length(flare)*24.0);
    light += vec3(1.,.51,.19)*(needle*.45+glint*1.14)*(1.0+surge*.52);
    light *= 1.0-smoothstep(.88,1.28,length(frame*vec2(.88,1.)));
    float localFlash = gesture.z * exp(-length(d)*15.0) * smoothstep(.43,.64,r);
    light += vec3(1.,.72,.44) * localFlash*.53;
    float vignette=1.-smoothstep(.90,1.28,length(frame*vec2(.88,1.)));
    color = vec4(1.0-exp(-light*1.58*vignette),1.0);
}
