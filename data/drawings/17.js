window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Japanese Chicken Cream Stew
bg p=check
bowl c=navy
fill c=creamy
chunk c=#f0c48a : 234 184 .95 -8; 330 172 1 10; 284 232 1 4; 392 222 .9 -14
potato : 292 178 .95 8; 210 220 .85 -14; 350 220 .95 0
carrot : 258 212 1 -14; 378 180 1 12; 326 252 .9 4
broc : 404 184 .72 8; 236 236 .68 -10; 312 200 .7 4
pea : 270 170 .8; 350 254 .8; 300 262 .8
# Tantanmen (Creamy Sesame Pork Ramen)
bg p=spot
bowl c=red l=black
nori : 432 128 .9 14
fill c=#eda56a t=oil
wave c=eggnoodle w=92 m=5 : 260 222
mince c=beef w=62 h=38 : 336 190
egg c=#fff6e6 : 226 178 1.1 -8
bokchoy : 418 204 .75 40
dots c=chilli in=300,250,120,20 n=18 w=9 l=1
ring : 320 168 1; 346 158 1; 362 178 1; 300 184 1; 332 186 1
chopsticks : 452 332 .9 -14
# Shabu-Shabu (Beef Hot Pot)
bg p=wood
pot c=#3f3a3a l=grey : 292 188
fill c=#f3dfa6 t=oil
cabbage c=#e6efb4 : 176 170 1.05 -14; 206 150 .95 8
spinach : 388 146 .95 24; 412 164 .95 50
noodles k=6 c=glassnoodle w=56 h=28 : 394 212
shiitake : 214 212 1; 258 232 1 10
ribbon c=#dd6f6c : 260 168 1.15 -8; 328 176 1.15 8; 316 222 1.2 -4
greens : 300 148 1; 222 184 .95 14
ring : 356 236 1.1; 294 194 1.1
dip c=#d9b06a b=white : 452 364 1.1
dip c=soy b=white : 346 384 1
chopsticks : 164 370 .75 -8
# Wafu Mushroom Spaghetti
def noristrips
line c=#1d3527 w=9 d="M-40,10L-6,-16M-24,16L14,-14M-34,-12L10,12M-4,18L34,-10M4,-18L40,8M-10,-20L-2,18"
line c=#4f7a5c w=2 d="M-37,8L-9,-14M7,-16L36,5"
end
bg p=check
wide c=#8a5a3c l=cream
noodles k=10 c=#f4cf7c w=162 h=82 u=1.2 : 300 220
mushroom : 206 208 1.05 -20; 402 214 1.05 18; 334 262 1.05 4
shiitake : 252 252 1 -8; 364 162 .95 8
bacon : 236 166 1.15 -14; 372 240 1.15 12; 256 214 1.1 24
noristrips : 304 178 1.15 -6
ring : 262 190 1.15; 346 212 1.15; 300 238 1.15; 398 184 1.1; 216 244 1.1
# Dak Gomtang (Korean Chicken Soup)
bg p=round
bowl c=#d8d2c4 l=white : 278 196 1.02
fill c=#f8ecc9 t=oil
rice w=78 h=34 u=1.1 : 204 214
shred c=#eec48a l=#fff3da w=98 h=46 u=1.35 : 308 212
ring : 286 176 1.25; 324 190 1.25; 362 212 1.25; 298 228 1.25; 396 238 1.2; 256 206 1.2; 336 248 1.2; 392 178 1.2; 196 188 1.2
greens : 320 174 1.05 -8
dots c=black in=290,212,120,48 n=12 l=1 w=6
dip c=#c9281a b=#5a4a42 : 446 336 1.1
bowl c=#5a4a42 l=grey : 214 360 .34
lettuce c=#dd4a28 : 200 354 .52 70; 232 356 .52 105
# Japanese Cabbage Rolls
bg p=stripe
wide c=#d9604a l=white
fill c=#f0d48c t=oil
cabbageroll : 232 180 1.35 -12; 368 184 1.35 10; 300 246 1.45 -3
bacon : 300 160 1.15 6; 196 226 1.1 -20; 408 236 1.1 16; 262 214 1.15 14; 344 218 1.15 -12
dots c=herb in=300,206,120,52 n=26 w=7
sprig : 304 236 .85
baguette : 440 364 .95 -10
# LA Galbi (Grilled Short Ribs)
bg p=stripe
platter c=#4a4442 l=#8a7f78
lettuce : 126 206 .95 -24; 162 172 .85 10
galbi c=#9a4018 : 306 172 1.15 -6; 312 226 1.2 -3; 290 280 1.15 -6
dots c=ivory in=304,226,118,64 n=40 w=6
ring : 250 162 1.2; 350 188 1.2; 278 240 1.2; 386 234 1.2; 226 276 1.2; 330 262 1.2
bowl c=ivory l=white : 440 284 .36
lettuce c=#dd4a28 : 424 278 .54 70; 456 280 .54 105
# Yuan Yaki (Citrus Soy Grilled Fish)
def glaze
path c=#c9782a ink=no o=.75 d="M-60,-20Q-20,-36 20,-34Q60,-32 74,-10Q40,-20 10,-18Q-30,-16-60,-6Z"
line c=#7a3f16 w=6 d="M-34,-27L-24,-14M0,-32L12,-18M34,-30L46,-16"
end
bg p=wave
bowl c=navy l=white : 440 138 .46
rice w=74 h=34 u=1.5 : 440 130
platter c=#7f9a8a l=#5f7a6a : 288 250 .9
asp c=#4f9a3a : 392 208 .8 -34; 412 226 .8 -28
broc : 432 180 .62 14; 460 200 .6 24
salmon c=#fbe8c4 l=#e2b878 : 236 220 1.25 -6
glaze : 236 220 1.25 -6
salmon c=#fbe8c4 l=#e2b878 : 316 270 1.3 -4
glaze : 316 270 1.3 -4
lemon : 170 276 1.05; 200 300 1.05
# Chikuzenni (Simmered Chicken and Root Vegetables)
bg p=spot
bowl c=#8f2f26 l=black
fill c=#a86428
chunk c=#dc9c52 : 226 176 1.1 -8; 358 166 1.1 10; 300 232 1.15 4
lotus : 292 172 1.2 -6; 398 214 1.15 10; 216 234 1.1 -10
shiitake : 340 208 1.1 8; 250 208 1.05 -10
carrot : 370 246 1.15; 268 260 1.1; 190 196 1.05
baton c=ivory : 312 194 .9 -30; 404 176 .85 24
snowpea : 296 146 .95 -20; 264 232 .95 24; 346 232 .95 -26; 420 192 .85 40
chopsticks : 430 338 .85 -14
# Soboro Don (Three-Colour Beef Bowl)
def egglayer
path c=#ffd04a d="M-58,-84Q0,-100 58,-84L62,86Q0,104-62,86Z"
line c=#fff0a8 w=9 d="M-40,-60h.1M-10,-74h.1M22,-60h.1M44,-40h.1M-26,-34h.1M8,-30h.1M34,-10h.1M-42,-4h.1M-8,2h.1M20,24h.1M-30,30h.1M44,46h.1M0,54h.1M-44,62h.1M24,72h.1"
line c=#e0a020 w=8 d="M-26,-70h.1M6,-56h.1M38,-66h.1M-44,-36h.1M-8,-14h.1M22,-6h.1M-28,12h.1M42,20h.1M-10,34h.1M22,50h.1M-24,56h.1M-4,78h.1"
end
def beeflayer
path c=#8a4522 d="M-62,-84L-62,86C-124,74-164,44-164,4C-164,-38-122,-72-62,-84Z"
line c=#c07a48 w=9 d="M-84,-58l5,3M-112,-36l5,-3M-80,-20l6,2M-138,-8l5,3M-104,2l6,-3M-78,30l6,2M-130,28l5,2M-100,46l6,2M-80,62l4,1"
line c=#5e2a12 w=9 d="M-100,-56l5,2M-88,-38l5,-2M-126,-24l5,2M-96,-12l5,3M-84,8l5,-3M-120,14l5,3M-104,28l5,-2M-82,46l5,2M-118,48l5,2"
end
bg p=round
bowl c=teal l=white
rice w=172 h=86 u=1 : 300 206
beeflayer : 300 206
path c=#5b9a34 d="M362,122C422,134 464,168 464,210C464,250 424,280 362,292Z"
egglayer : 300 206
pea n=26 in=406,208,38,62 s=1.05
pea : 372 146 1.05; 374 268 1.05; 392 154 1.05; 390 264 1.05
`);
