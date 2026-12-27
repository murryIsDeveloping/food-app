window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Khao Piak Sen (Lao Chicken Noodle Soup)
def pull
path c=#f6dcae w=3 d="M-46,6C-30,-12,-8,-8,10,-14C26,-18,40,-12,48,-6C40,4,24,2,8,6C-10,10,-28,18,-46,6Z"
line c=#d9a866 w=3 d="M-32,3C-16,-5,6,-3,34,-8"
end
bg p=round
bowl c=teal l=white
fill c=palebroth t=oil
wave c=#fffaf0 w=86 m=4 k=17 : 242 208
wave c=#fffaf0 w=62 m=3 k=17 : 364 228 1 -6
pull : 296 194 1.05 24; 372 186 1.05 -16; 330 168 1.1 4; 316 206 1.1 -10; 360 202 1.05 12; 338 188 1.1 -4
crisps : 312 172 .8 -10; 378 214 .8 20
ring : 196 180 1.1; 224 172 1.1; 212 226 1.1; 262 246 1.1; 414 204 1.1; 402 226 1.1; 300 236 1.1
sprig : 254 162 .95 -14; 426 176 .7 18
chopsticks : 446 338 .9 -14
# Choo Chee Salmon
bg p=stripe
skillet
fill c=redcurry t=oil
salmon : 268 192 1.25 -8; 316 266 1.3 -6
swirl c=coconut : 208 262 .8 -10; 398 206 .8 14
capsicum : 246 170 .8 10; 350 244 .85 -16; 292 276 .75 20
shreds c=darkgreen d=#1d4a22 : 292 184 .8 -10; 306 250 .8 8
bay c=darkgreen : 408 238 .8 -40; 184 218 .75 30
# Ohn No Khao Swe (Burmese Coconut Noodles)
bg p=spot
bowl c=orange l=cream
fill c=#f6d389
wave c=eggnoodle w=104 m=5 k=11 : 262 226
chunk c=#e3a95c : 330 166 .95 -8; 392 188 .95 14; 270 168 .85 6
egg : 226 178 1.2 -10; 384 232 1.15 8
onion c=#a5622c : 312 206 .9 10; 292 252 .85 -8
dots c=chilli in=310,226,110,26 n=16 w=8 l=1
ring : 336 200 1.1; 354 214 1.1; 322 240 1.1; 262 194 1.1
sprig : 300 176 .85
wedge : 440 176 .85 -28
# Burmese Pork Curry
def belly
path c=#a8481f d="M-36,-12L-8,-28L34,-18L36,14L6,30L-34,18Z"
path ink=no c=#f3cf9c d="M-34,-2L6,9L35,-3L35,5L6,18L-34,7Z"
path ink=no c=#7c3013 d="M-33,12L6,24L35,10L35,14L6,29L-33,18Z"
line c=white w=4 o=.6 d="M-22,-12L-6,-20"
end
bg p=wave
plate l=red
rice w=88 h=56 : 214 196 1 -4
pool c=#8f3515 w=122 h=78 : 344 254
line c=#e8862e w=5 o=.8 d="M250,286C290,322,370,330,420,300"
belly : 318 212 1.1 -6; 392 224 1.1 10; 286 264 1.1 8; 360 276 1.2 -8; 430 272 .95 16
lemongrass : 356 174 .85 -16
onion c=#c9743a : 330 242 .8; 404 254 .7 12
cucumber : 160 254 1; 188 278 1.05 8
chilli : 236 164 .75 14
# Singapore Chilli Prawns
bg p=check
wide c=navy l=white
fill c=#d8391b
eggstrips c=#ffd873 : 224 202 1; 372 180 1 14; 300 262 1.05 -6; 404 236 .9 20
prawn : 234 180 1.15 -14; 318 164 1.15 6; 394 200 1.15 22; 272 236 1.2 -6; 356 244 1.2 12
eggstrips c=#ffd873 : 306 208 .85 -10
greens : 336 206 .75; 236 238 .6 20
sprig : 294 188 .85; 404 164 .75 20; 200 224 .7 -20
# Cha Ca (Turmeric Dill Fish)
bg p=wood
platter l=green
noodles c=#fff6e2 k=9 w=186 h=96 : 298 232
greens : 206 200 1.2 -10; 396 206 1.2 14; 300 170 1.1
chunk c=#f2b21f d=#b5761a : 226 216 1.25 -10; 310 192 1.3 6; 268 262 1.3 4; 356 256 1.3 -12; 392 212 1.15 10
dill : 268 206 1.25 70; 210 254 1.15 -60; 342 218 1.3 20; 316 272 1.1 95; 408 236 1.1 40; 262 170 1.1 -20
peanut : 296 230 1.1; 242 240 1.1 30; 350 180 1.1 -20; 384 250 1.1; 194 222 1.1; 300 292 1.1 20
wedge : 186 288 .95 -10
dip c=#e6c25c : 456 336 1
# Golden Turmeric Fish with Tomato Sambal
def fillet
path c=fish d="M-86,2C-84,-26,-40,-36,20,-32C64,-30,92,-12,88,8C84,30,30,36,-20,34C-60,34,-88,26,-86,2Z"
path ink=no c=#e0c39a d="M-84,10C-40,28,40,28,87,8C82,28,30,34,-20,32C-60,32,-84,26,-84,10Z"
path c=#f0ac1c w=3 d="M-78,-2C-70,-26,-30,-32,20,-29C60,-27,82,-14,80,0C70,12,52,4,38,12C20,20,4,8,-14,14C-34,20,-60,10,-78,-2Z"
line c=#fbd76a w=5 d="M-54,-14C-30,-22,0,-22,20,-21"
end
bg p=wave
tray l=#f8edd8
fillet : 290 142 1.2 -4; 310 226 1.25 3; 292 314 1.25 -3
tomato : 262 130 .85; 300 126 .8; 336 142 .8; 278 214 .9; 322 212 .85; 360 230 .8; 254 306 .85; 298 300 .9; 338 314 .8
tomatowedge : 412 162 .8 20; 190 246 .8 -16; 404 288 .85 -8
sprig : 318 122 .7; 300 222 .75 20; 276 322 .7 -20; 190 172 .8; 416 236 .75
wedge : 192 316 1 10
# Lumpiang Shanghai
bg p=plain
leafmat
roll : 228 262 1.12 -6; 352 266 1.12 -4; 292 290 1.12 -8
roll : 238 222 1.12 6; 356 226 1.12 -8; 300 246 1.12 2
roll : 262 186 1.12 -10; 344 190 1.12 6
roll : 304 158 1.12 -4
cucumber : 168 206 1.05; 192 188 1.05 10
dip c=chilli : 430 304 1.1
sprig : 176 256 .85 -14
# Soto Betawi (Jakarta Beef Soup)
bg p=stripe
bowl c=darkgreen l=white
fill c=#fbe6bd t=oil
wedgepotato : 206 184 1.05 -20; 404 206 1.05 18; 232 240 1.05 14
beef c=#a5633a : 270 176 1.15 -8; 344 180 1.15 14; 306 228 1.2 -4
tomatowedge : 398 166 .95 14; 210 212 .95 -10; 374 238 .95 -8
crisps c=#e0a13c : 304 220 1; 344 170 .85 -14
greens : 270 168 .7; 340 204 .65 10
cinnamon : 306 146 .7 -12
dip c=#b5481f : 456 338 .95
# Pork Rad Na (Noodles in Gravy)
bg p=round
wide c=blue l=white
noodles c=#f6e2c0 k=22 w=164 h=84 : 300 208
pool c=#b8702c w=124 h=60 : 316 224
bokchoy : 402 190 .8 60; 226 236 .78 -108
slice c=#e3ab7e d=#a5683c : 278 212 1 -14; 346 200 1 8; 312 234 1.05 -4; 372 238 .95 14
pulse c=cream : 296 186 .9; 344 220 .8; 268 244 .8
ring c=red : 316 180 1.2; 386 218 1.1; 320 262 1.1
# Mi Quang (Turmeric Chicken Noodles)
bg p=spot
bowl c=#c9683c l=cream
fill c=#e0a045
noodles c=#fff0c4 k=18 w=150 h=74 : 296 208
lettuce : 176 196 .66 -56; 206 160 .66 -30; 246 144 .6 -8
chunk c=#eda21c d=#a8640f : 316 176 1.05 -8; 386 190 1.05 12; 344 218 1.1 4
basil : 338 188 .8 -10; 420 214 .7 30
peanut : 282 192 1.1; 354 246 1.1 30; 262 222 1.1; 306 244 1.1 -20; 368 166 1.1; 230 206 1.1
ring : 276 172 1.1; 312 212 1.1; 226 236 1.1; 384 226 1.1; 354 200 1.1
sprig : 262 176 .8 -14
wave c=#fff0c4 w=44 m=2 k=15 : 262 246 1 4
# Suki Haeng (Thai Sukiyaki Stir-Fry)
bg p=check
wok
noodles c=#f6e6c6 k=7 w=150 h=72 : 300 204
cabbage : 206 184 .9 -20; 392 178 .9 20; 300 248 .9
eggstrips : 248 172 1.05 -10; 354 238 1.1 14; 262 232 .95 10
chunk : 294 178 .95 6; 372 206 .95 -12; 222 218 .95 8
spinach : 336 164 .8 50; 412 212 .75 100; 196 158 .7 -60; 314 238 .75 -80
baton c=#a8d16a : 330 206 .8 30; 258 202 .8 -24
capsicum : 300 212 .7 10; 384 240 .65
dots c=cream in=300,204,110,44 n=22 w=5 l=4
# Kapitan Chicken
bg p=wave
pot c=yellow l=cream
fill c=#c9501c t=oil
drumstick : 232 176 1.2 -44; 352 214 -1.3 32
bay c=darkgreen : 380 154 .9 14; 180 224 .75 -36
crisps : 366 200 1.05 -10; 226 168 .95 14
swirl c=coconut : 250 250 .8 6; 420 236 .5 -10
wedge : 300 262 .85 -6
chilli : 420 188 .7 20
# Gai Tom Khamin (Turmeric Chicken Soup)
def turm
ellipse c=#f08a1c rx=17 ry=12
ellipse c=#ffc04a ink=no rx=10 ry=6
end
bg p=round
bowl c=white l=white
fill c=#f7bd2c t=oil
lemongrass : 400 232 .85 -24
drumstick c=#f3cf98 : 366 170 -1.1 34; 236 206 1.35 -34
bay c=#4c8f3c : 254 146 .8 -14; 426 192 .75 60
turm : 330 250 1.1; 296 260 1 20; 364 240 1; 172 212 1; 316 160 1
sprig : 256 196 .9; 384 164 .8 14
ring c=red : 338 226 1.1; 400 202 1.1
steam : 300 62 1
# Som Tam with Grilled Prawns
def papaya
line c=#8ea05a w=12 d="M-52,10C-30,-14,-6,14,18,-6S42,-6,52,-12M-44,-12C-20,-22,4,2,50,8M-30,20C-8,6,18,22,42,20"
line c=#eef5c6 w=7 d="M-52,10C-30,-14,-6,14,18,-6S42,-6,52,-12M-44,-12C-20,-22,4,2,50,8M-30,20C-8,6,18,22,42,20"
end
bg p=wood
plate l=orange
mound c=#cfdd94 t=shred w=122 h=78 : 256 224
papaya : 200 200 1 10; 292 184 1.05 -14; 236 170 1 -6; 312 222 1 20; 196 238 1 -12; 262 224 1.1 4; 284 264 1 -8; 224 270 .95 8
shreds c=orange : 232 208 .95 20; 300 246 .85 -20; 288 170 .8 10
prawn : 384 188 1.15 10; 412 240 1.15 24; 368 282 1.15 14
tomatowedge : 252 184 .85 -14; 180 226 .85 18; 310 210 .8 20; 246 252 .9 -4
bean : 272 210 .95 -24; 216 250 .9 20; 214 180 .8 -30
peanut : 268 160 1.2; 206 214 1.2 20; 292 228 1.2 -30; 264 280 1.2; 320 180 1.2; 232 230 1.2
ring c=red : 236 194 1.2; 278 240 1.2; 190 264 1.1
wedge : 316 308 1 -8
`);
