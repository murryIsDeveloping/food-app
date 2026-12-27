window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Beef Massaman Curry
bg p=round
bowl c=#e0a33a l=cream
fill c=#c57a35 t=oil
beef : 238 176 1 8; 356 170 1.05 -18; 300 228 1.1 4
potato : 298 172 1.1 6; 214 218 1.05 -10; 382 218 1.1 10; 334 206 .85 -14
onion c=ivory : 266 206 1 -10; 344 250 1 8
peanut : 250 240 1.1 20; 322 190 1.1 -30; 400 184 1.1; 290 258 1.1 40; 226 196 1.1 -20
cinnamon : 416 232 .75 -30
chilli : 312 154 .65 -8
# Thai Basil Chicken
bg p=stripe
plate l=darkgreen
rice w=92 h=62 : 212 212
mound t=smooth c=#5a2a14 w=106 h=62 u=1.15 : 364 246
chunk c=#b8713a : 318 212 .9 -10; 382 196 .95 12; 428 234 .9 20; 306 256 .9 8; 368 244 1 -6; 416 274 .85 10; 344 284 .85 -8
basil : 346 218 .85 -14; 408 214 .85 16; 338 270 .85 10; 398 254 .9 -10
chilli : 372 280 .75 -14; 356 184 .7 14
ring c=red : 316 236 1.1; 430 256 1.1; 380 228 1.1
# Thai Fried Rice with Prawns
bg p=check
plate c=#7cc0bd l=white
rice c=#efc98a d=#c98f4a w=128 h=82 u=1.2 f=white,green,cheese : 284 232
eggstrips : 220 226 .8 -10; 330 262 .8 10
prawn : 244 182 1 -10; 312 170 1 8; 284 222 1.05 -4
cucumber : 400 176 1.05; 420 200 1.05; 434 226 1.05
tomatowedge : 402 262 1 -10; 372 286 1 6
wedge : 200 284 1 8
sprig : 350 196 .9 14; 218 170 .75 -20
# Thai Yellow Prawn Curry
bg p=round
bowl c=purple l=ivory
fill c=yellowcurry t=oil
coin c=#fbe09a d=#d9a94e : 208 184 1.15; 384 166 1.15; 248 246 1.15; 412 212 1.15
baton c=#fff0c4 : 262 160 .95 -24; 356 246 .95 14; 182 214 .85 20
carrot : 326 152 .95; 398 238 .95; 204 224 .95
prawn : 250 192 1 -14; 338 186 1.05 10; 302 230 1.05 -4
basil : 296 176 .85 -6
crisps : 376 212 .95; 250 226 .85 -14
ring c=red : 292 196 1.2; 362 154 1.1; 228 160 1.1; 340 254 1.1
# Chicken Larb Lettuce Cups
bg p=wood
board
lettuce : 172 222 1.62 -10; 428 222 1.62 10; 300 226 1.66
mince c=#c98242 l=#fbe0b0 w=42 h=62 u=1.05 : 174 226; 426 226; 300 230
onion : 162 206 .85 -50; 314 250 .85 30; 436 200 .85 40
basil : 186 184 .7 20; 292 196 .7 -24; 416 248 .7 -14
ring c=red : 186 232 1.3; 170 262 1.3; 316 218 1.3; 286 240 1.3; 408 212 1.3; 442 232 1.3
pulse c=#f3d08c : 194 212 .75; 160 240 .75; 296 270 .75; 318 190 .75; 426 178 .75; 434 268 .75
wedge : 236 334 1 -8; 364 334 1 8
# Northern Thai Pork Belly Curry (Gaeng Hang Lay)
bg p=wave
pot c=terracotta l=#e0ad84
fill c=#8f3e18 t=oil l=#dd8a45
def belly
path c=#a4491f d="M-42,-22L34,-28L44,18L36,34L-36,36L-46,24Z"
path ink=no c=#f2c795 d="M-41,-10L38,-16L41,-4L-43,3Z"
path ink=no c=#e3a56c d="M-44,14L42,8L42,16L-45,23Z"
line c=white w=5 o=.55 d="M-32,-17L6,-20"
end
belly : 232 170 1 -10; 336 166 1.05 8; 402 200 1 16; 208 218 1 6; 296 218 1.15 -4; 372 246 .95 4
def shallot
path c=#a8476f d="M0,-26C6,-18 24,-12 24,6C24,22 10,28 0,28C-10,28-24,22-24,6C-24,-12-6,-18 0,-26Z"
line c=#dd94ae w=4 d="M-8,-10C-14,0-14,12-8,20M6,-12C12,0 12,12 6,20"
end
shallot : 284 160 .8 20; 256 240 .9 -20; 432 222 .8 30
shreds c=#ffd968 : 310 200 1 -10; 384 190 .8 20; 226 196 .75 -20
cinnamon : 326 262 .8 -8
# Thai Jungle Curry with Chicken
bg p=spot
wide c=#3f7a4a l=white
fill c=#d0642a t=oil l=#ffa65e
chunk c=#f0cb98 : 232 176 1 -8; 352 168 1 10; 294 226 1.05
eggplant c=#6fae4c : 292 162 .95 -8; 398 208 .95 10; 214 228 .95 6
baton c=#ffe06a : 262 198 1.05 -34; 340 214 1.05 30; 354 254 1.05 -10
bean : 306 256 1 -12; 324 188 .95 16
chilli : 240 258 .9 14; 404 176 .85 10
basil : 298 200 .85 -4
# Thai Green Chicken Curry
bg p=round
bowl c=terracotta l=cream
fill c=#b5c964 t=oil l=#e6efb0
chunk c=#f3dcae : 244 172 .95 -8; 350 166 1 10; 292 218 1 -4; 396 212 .95 14
eggplant : 298 160 1 -6; 208 210 .95 10; 346 234 1 8
snowpea : 250 208 1 -26; 330 194 1 20; 392 180 .9 -14; 262 250 1 6
swirl : 306 192 .9 -4
basil : 294 194 .9 -8; 392 238 .75 14
ring c=red : 226 180 1.2; 324 160 1.2; 364 206 1.2; 306 250 1.2; 266 232 1.2
wedge : 202 176 .9 -20
# Thai Red Curry with Chicken and Pumpkin
bg p=check
bowl c=black l=#8b7f78
fill c=#e2602f t=oil l=#ffb27a
def pumpkin
path c=#ffb03a d="M-34,-14L-6,-28L34,-18L32,10L4,28L-30,14Z"
path ink=no c=#e98a1e d="M-32,-10L2,0L4,26L-28,13ZM4,0L32,-14L30,9L6,25Z"
path c=#4f8a3a d="M-30,14L4,28L32,10L30,18L4,36L-30,22Z"
line c=white w=5 o=.6 d="M-20,-14L-6,-21"
end
pumpkin : 226 172 1.05 -6; 322 154 1 8; 396 190 1.05 14; 256 238 1.05 4; 362 238 1 -10
chunk c=#f0cd98 : 276 178 .95 -8; 358 182 .9 12; 204 214 .85 6; 310 220 1 -4
bean : 250 204 1 -24; 334 200 1 16; 304 256 .95 -6; 398 226 .85 30
swirl c=#fff0d8 : 306 190 1.1 -4
basil : 300 188 .95 6
# Rama Chicken with Peanut Sauce and Spinach
bg p=wave
plate l=orange
rice w=86 h=56 : 210 184
spinach : 256 254 1.1 -96; 276 294 1.1 -126; 322 318 1.05 -160; 380 318 1.05 160; 432 290 1.1 126; 452 244 1.1 90; 426 196 1.05 52; 366 172 1.05 10; 306 184 1 -24
pool c=#c98236 l=#ffe2ae w=100 h=70 : 354 246
slice c=#f8dca8 d=#d49a55 : 318 214 1.05 -16; 378 210 1.05 10; 318 262 1.05 8; 384 256 1.05 -8
path c=#c98236 d="M-62,-6C-46,-26-14,-12 6,-24C28,-34 60,-22 62,-4C62,8 46,4 44,16C42,28 30,26 28,14C22,4 6,8 2,20C-2,32-16,28-16,14C-22,4-60,14-62,-6Z" : 350 232 1.05
line c=#ffe2ae w=6 o=.8 d="M-46,-8C-30,-16-10,-8 4,-14" : 350 232
pulse c=#f6d596 : 312 226 .8; 352 220 .8 40; 390 222 .8; 334 246 .75; 376 240 .8 20; 408 262 .75; 300 276 .75; 354 288 .75 -30
# Golden Coconut Chicken Curry
bg p=stripe
pot c=teal l=cream
fill c=#efb93e t=oil l=#fff0b0
chunk c=#f7dca2 : 232 176 1.05 -8; 336 164 1.05 10; 288 224 1.1 -4; 392 218 1 14
broc : 286 166 .8 -10; 396 170 .8 10; 212 222 .8 -6; 344 218 .85 6
star : 252 214 .95; 372 246 .85
cinnamon : 320 258 .8 -8
crisps : 316 192 1; 236 158 .85; 408 200 .8
sprig : 264 194 .7 -10; 366 188 .7 10
# Thai Coconut Pumpkin Soup
bg p=spot
naan c=#f3d08c : 408 108 1.15 24; 330 84 1.1 -4
wide c=white l=white
fill c=#f08a1e l=#ffc070
line c=#fff6e4 w=11 d="M-100,6C-96,-46 86,-52 96,0C98,40-58,44-62,8C-60,-18 44,-22 50,2C46,18-10,18-18,8" : 300 214
sprig : 290 204 1.05 -8; 322 214 .95 14
crisps : 256 222 1.05; 352 196 1.05 20; 310 242 .95 -14
# Thai Steamed Fish with Lime and Garlic
bg p=stripe
platter c=#3f8f86 l=cream
pool c=#f0df86 l=white w=190 h=84 : 300 238
bokchoy : 146 216 .78 -34; 454 212 .78 34
lemongrass : 256 156 .9 -8; 354 156 .9 8
salmon c=#fff6e4 : 262 204 1.25 -8; 338 246 1.3 4
lemon c=#8cc152 : 214 236 .8; 414 206 .75; 428 224 .75
ring c=red : 256 192 1.25; 300 204 1.2; 322 232 1.25; 372 234 1.25; 250 270 1.2; 288 294 1.2; 370 296 1.2
path c=#ffe9a8 w=3 d="M-9,-3L4,-8L9,0L-4,7Z" : 230 196 1; 276 206 1 30; 344 246 1; 300 244 1 50; 392 246 1 20; 268 288 1; 340 302 1 40; 224 272 1
sprig : 282 184 .9 -10; 348 222 .95 10
# Thai Beef Salad
bg p=round
plate c=ivory l=maroon
lettuce : 172 224 1.15 -72; 214 158 1.15 -38; 300 138 1.15; 386 158 1.15 38; 428 224 1.15 72; 212 290 1.05 -122; 388 290 1.05 122
cucumber : 206 212 1.2; 216 240 1.2; 392 210 1.2; 388 240 1.2
onion : 262 174 1.05 -16; 342 172 1.05 14
slice c=#d9636a d=#5a2a16 l=#f6b4ac : 236 214 1.3 -34; 276 220 1.3 -26; 318 228 1.3 -20; 360 238 1.3 -14
tomato : 300 172 1; 252 274 1.05; 292 292 1.05; 414 190 .95
pulse c=#efc27a : 250 200 .7; 332 212 .7; 338 280 .7; 372 266 .7
basil c=#58b04a : 326 280 .85 10; 226 176 .8 -14
ring c=red : 286 202 1.1; 370 222 1.1
`);
