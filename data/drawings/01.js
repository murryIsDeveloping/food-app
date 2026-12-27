window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Lemon Prawn Spaghetti
bg p=round
wide c=teal l=white
noodles c=pasta k=10 w=148 h=74 u=1.35 : 300 206
prawn : 236 186 .95 -20; 330 160 .95 14; 388 216 .9 44; 290 236 .95 -6
wedge c=#ffcf33 : 418 180 .9 14; 214 246 .9 -12
dots c=herb in=300,196,110,50 n=22 w=6 l=6
sprig : 344 212 .9 10
# Lentil Mushroom Bolognese
bg p=check
plate l=teal
noodles c=pasta k=10 w=164 h=88 u=1.2 : 300 226
mound c=#c4502a t=dot w=104 h=52 u=1.3 f=orange,#e8a04a,#8e2f1a : 300 200
mushroom : 238 182 .95 -16; 352 176 1 18; 296 214 .95 -4
carrot : 270 158 .7 -10; 366 214 .75 14; 234 222 .7 8
shave : 316 160 1 -12; 330 202 .9 24; 262 200 .85 -20
basil : 306 140 .85 0
# Seafood Spaghetti Marinara
bg p=wave
wide c=navy l=white
noodles c=#f0894a k=10 w=150 h=76 u=1.35 : 300 208
mussel : 205 182 1.16 -20; 398 189 1.16 24; 306 256 1.16 6
prawn : 264 170 1.05 -18; 356 222 1.05 24
salmon c=fish : 324 159 0.65 -10
squid : 237 224 1.10 -12; 409 233 1.05 16; 306 208 1.16 0
sprig : 291 195 0.73 -10; 380 163 0.79 16
dots c=herb in=300,206,120,50 n=16 w=5 l=6
# Pork and Fennel Ragu
bg p=stripe
bowl c=sage l=cream
fill c=#d9643a
penne c=#f2b060 : 189 176 1.15 -24; 264 152 1.15 12; 345 152 1.15 -16; 415 179 1.15 28; 172 219 1.15 14; 429 223 1.15 -20; 223 257 1.15 -8; 304 270 1.15 10; 379 255 1.15 -26
mince c=#b9683f w=88 h=44 : 300 206
penne c=#f2b060 : 244 228 1.15 26; 357 223 1.15 -14
dill : 295 167 1.21 -24; 331 176 1.09 30; 223 199 0.92 -50
dots c=#ffd84a in=300,194,76,34 n=14 w=5 l=9
shave : 266 192 1.03 -10; 348 194 1.03 18
# Pan-Fried Gnocchi with Pumpkin and Spinach
bg p=wood
skillet
pool c=#d99a3c w=150 h=76 : 300 232 1.10
spinach : 194 212 0.99 -50; 264 170 0.99 10; 394 188 0.99 50; 333 287 0.99 160
potato c=orange : 221 183 1.10 -10; 340 174 1.16 14; 416 236 1.10 6; 257 267 1.16 -8
gnocchi c=#f0bd62 : 284 194 1.21 -14; 380 210 1.21 18; 201 240 1.21 10; 322 229 1.26 -8; 373 265 1.21 -20; 259 227 1.21 20; 313 273 1.16 8
spinach : 300 205 0.83 -35; 414 203 0.77 70; 223 271 0.77 -100
shave : 344 203 0.99 -14; 241 205 0.94 16; 344 254 0.94 10
# Lemon Ricotta Pasta with Spinach
bg p=spot
wide c=yellow l=white
noodles c=#fbe9b4 k=10 w=150 h=76 u=1.35 : 300 208
spinach : 218 189 1.10 -56; 280 161 1.04 -10; 366 170 1.10 40; 407 218 1.04 84; 251 247 1.04 -120; 341 252 1.04 130
dollop : 304 193 1.38 0
lemon : 377 210 0.94 10; 225 222 0.88 -10
dots c=#ffd23f in=304,186,34,12 n=8 w=4 l=8
# Basil Pesto Pasta
bg p=round
bowl c=terracotta l=cream
fill c=#5f8f2c
penne c=#9cbd48 : 194 174 1.26 -22; 276 154 1.26 14; 362 154 1.26 -18; 420 188 1.26 26; 175 221 1.26 12; 249 199 1.32 -12; 336 199 1.32 20; 412 235 1.26 -16; 232 250 1.26 24; 321 246 1.32 -8; 372 270 1.15 14
pulse c=#f3d58c : 223 185 0.92; 307 172 0.92 20; 379 212 0.92; 283 228 0.92; 357 239 0.86 30; 206 239 0.86
shave : 266 181 1.09 -12; 384 176 1.03 20; 295 268 1.03 8
basil : 307 203 1.32 -6
# Creamy Chicken and Bacon Fettuccine
bg p=plain
plate l=red
noodles c=#ecc980 k=22 w=158 h=84 u=1.2 : 300 230
def nest
tube c=#f8dc98 w=17 d="M-132,-4C-112,-66 30,-84 122,-30"
tube c=#fdebb8 w=17 d="M-96,-18C-60,-62 70,-62 134,4"
tube c=#f8dc98 w=17 d="M-136,8C-126,46 -70,66 -4,66"
tube c=#fdebb8 w=17 d="M136,-4C132,44 60,72 -30,62"
tube c=#f8dc98 w=17 d="M-116,-20C-124,30 -30,56 52,48"
tube c=#fdebb8 w=17 d="M112,-24C118,20 40,44 -56,36"
tube c=#f8dc98 w=17 d="M-84,-26C-90,14 -10,32 66,24"
end
nest : 300 226 1.06
slice c=#fbe3b8 d=roast : 228 202 1.15 -24; 274 190 1.15 -18; 322 188 1.15 -14; 370 194 1.15 -8
bacon : 212 236 1.3 -14; 268 238 1.3 16; 330 234 1.3 -10; 392 230 1.3 24; 300 154 1.2 8; 354 272 1.25 -20; 250 276 1.25 14
sprig : 300 216 .8 0; 404 200 .7 24
dots c=herb in=300,230,120,54 n=18 w=5 l=6
# Mushroom Ragu Pasta
bg p=wave
bowl c=#3f6b52 l=cream
noodles c=#c08a4c k=16 w=156 h=80 u=1.25 : 300 208
def nest
tube c=#e6b974 w=13 d="M-134,-2C-120,-66 30,-88 122,-36"
tube c=#f3cf92 w=13 d="M-112,-26C-70,-74 70,-74 136,0"
tube c=#e6b974 w=13 d="M-100,-14C-60,-52 60,-56 112,-10"
tube c=#f3cf92 w=13 d="M-138,4C-136,46 -70,70 4,69"
tube c=#e6b974 w=13 d="M138,0C134,46 60,74 -40,64"
tube c=#f3cf92 w=13 d="M-126,-14C-134,34 -50,62 40,56"
tube c=#e6b974 w=13 d="M124,-18C132,24 60,54 -30,50"
tube c=#f3cf92 w=13 d="M-108,-22C-112,22 -40,44 50,40"
tube c=#e6b974 w=13 d="M106,-24C108,16 40,38 -50,32"
tube c=#f3cf92 w=13 d="M-88,-24C-92,8 -20,26 60,20"
end
nest : 300 208 1.06
mound c=#6d4127 t=mince w=92 h=40 u=1.3 : 300 186
mushroom c=#e2b985 : 240 180 1.1 -24; 302 160 1.1 -2; 362 182 1.1 20
shave : 274 206 1.1 -14; 336 206 1.1 18
rosemary c=#5f9a40 : 306 224 .85 -10
# Creamy Sausage and Kale Orecchiette
bg p=check
wide c=red l=cream
fill c=#f0a27c
lettuce c=darkgreen : 178 206 .7 -64; 272 152 .66 -16; 398 176 .7 48; 366 262 .66 128
shell : 222 176 1.4 -10; 330 156 1.35 12; 270 200 1.45 6; 356 200 1.45 -12; 420 222 1.35 14; 214 240 1.4 -8; 286 262 1.4 8; 326 236 1.45 -6
nugget c=#a8572f : 312 186 .85; 402 200 .8 20; 246 236 .85 -10; 368 238 .85 14; 178 212 .8
shave : 294 224 1.05 -10; 250 172 .95 18; 330 274 .95 -8
# Lemon Broccoli Pasta
bg p=stripe
bowl c=blue l=white
fill c=#eec95c
bow : 195 176 1.18 -20; 280 152 1.18 12; 368 158 1.18 -14; 424 197 1.18 22; 180 228 1.18 16; 300 206 1.23 -10; 392 244 1.18 14; 246 255 1.18 -14; 329 264 1.18 10
broc : 234 194 0.95 -8; 343 181 1.01 8; 304 241 0.95 -4; 412 221 0.84 14; 192 206 0.78 -14
lemon : 263 226 0.84 -10; 370 212 0.84 14
dots c=chilli in=300,206,120,54 n=14 w=6 l=3
# Ricotta Gnocchi with Creamy Mushroom Sauce
bg p=spot
wide c=sage l=cream
fill c=#ddb984
gnocchi c=#fff4d2 : 196 184 1.35 -14; 268 160 1.35 8; 338 160 1.35 -10; 404 188 1.35 18; 178 226 1.3 12; 252 206 1.4 -6; 330 204 1.4 14; 412 234 1.3 -12; 232 258 1.35 14; 304 246 1.4 -4; 368 260 1.35 10
mushroom : 222 218 1.05 -18; 302 178 1.05 6; 370 218 1.05 20
rosemary c=#5b8f3a : 294 214 .85 -12; 392 172 .7 14; 258 280 .7 -6
dots c=herb in=300,212,136,56 n=16 w=4 l=5
# Braised Chicken Ragu
bg p=wood
platter l=red
noodles c=#c97a3c k=16 w=172 h=82 u=1.2 : 300 228
def nest
tube c=#f0a662 w=13 d="M-134,-2C-120,-66 30,-88 122,-36"
tube c=#fbc684 w=13 d="M-112,-26C-70,-74 70,-74 136,0"
tube c=#f0a662 w=13 d="M-100,-14C-60,-52 60,-56 112,-10"
tube c=#fbc684 w=13 d="M-138,4C-136,46 -70,70 4,69"
tube c=#f0a662 w=13 d="M138,0C134,46 60,74 -40,64"
tube c=#fbc684 w=13 d="M-126,-14C-134,34 -50,62 40,56"
tube c=#f0a662 w=13 d="M124,-18C132,24 60,54 -30,50"
tube c=#fbc684 w=13 d="M-108,-22C-112,22 -40,44 50,40"
tube c=#f0a662 w=13 d="M106,-24C108,16 40,38 -50,32"
tube c=#fbc684 w=13 d="M-88,-24C-92,8 -20,26 60,20"
end
nest : 300 228 1.18
pool c=#c65c2a w=112 h=48 : 300 206
shred c=#d9955a w=84 h=42 u=1.35 : 300 194
strip c=#f0c592 : 262 206 .85 -24; 300 176 .85 12; 346 196 .85 30; 304 218 .85 -8
carrot : 206 212 .9 -12; 394 206 .9 14; 252 240 .9 8; 352 238 .9 -10
shave : 262 188 1 -14; 332 200 1 16
rosemary c=#4f8f38 : 304 160 1 -14
`);
