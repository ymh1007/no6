import * as THREE from "https://unpkg.com/three@0.108.0/build/three.module.js";
import { FBXLoader } from "https://unpkg.com/three@0.108.0/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "https://unpkg.com/three@0.108.0/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "https://unpkg.com/three@0.108.0/examples/jsm/controls/OrbitControls.js";

<script type="importmap">
{
    "imports": {
        "three": "https://unpkg.com/three@0.108.0/build/three.module.js",
        "GLTFLoader": "https://unpkg.com/three@0.108.0/examples/jsm/loaders/GLTFLoader.js",
		"OrbitControls": "https://unpkg.com/three@0.108.0/examples/jsm/controls/OrbitControls.js"
    }
}
</script>

(() => {

    let yOffset = 0;
    let prevScrollHeight = 0;
    let currentScene = 0;
    let enterNewScene = false;

    let WIDTH = 500;
    let HEIGHT = 500;

    let scene, camera, renderer;
    let scene1, camera1, renderer1;

    let model = new THREE.Object3D();
    let modelBody = new THREE.Object3D();
    let modelBody1 = new THREE.Object3D();

    let controls;

    let moveNum = 0;
    let scrollTop = 0;

    const loading = document.querySelector(".loading");
    const percentEl = document.querySelector(".percent");

    const sceneInfo = [
        {
            type: 'sticky',
            heightNum: 4,
            scrollHeight: 0,
            objs: {
                container: document.querySelector('#scroll-section-0'),
                canvas: document.querySelector('#canvasWrap'),
                iphone_wrap: document.querySelector('.iphone-wrap'),
            }, values: {
                model_set: [ -110, 20, { start: 0.2, end: 0.45 } ],
                model_y: [ 0, Math.PI * 2 + 0.1, { start: 0.45, end: 0.9 } ],
            }
        },
        {
            type: 'sticky',
            heightNum: 3,
            scrollHeight: 0,
            objs: {
                container: document.querySelector('#scroll-section-1'),
                canvas: document.querySelector('#canvasWrap'),
                sub_detail: document.querySelector('.sub-detail'),
                sub_img: document.querySelector('.sub-detail img'),
            }, values: {
                model_set1: [ 20, 150, { start: 0, end: 0.3 } ],
                model_set2: [ -70, 20, { start: 0.35, end: 0.5 } ],
                model_x1: [ 0, 1.4, { start: 0.55, end: 0.65 } ],
                model_y1: [ 0, Math.PI, { start: 0.55, end: 0.65 } ],
                model_z1: [ 0, -Math.PI / 2, { start: 0.55, end: 0.65 } ],
                sub_detail_opacity: [ 0, 1, { start: 0.65, end: 0.7 } ],
                sub_img_opacity: [ 0, 1, { start: 0.7, end: 0.75 } ],
                canvas_translateY: [ -50, -125, { start: 0.85, end: 1 } ],
                sub_detail_translateY: [ -50, -125, { start: 0.85, end: 1 } ],
            }
        },
        {
            type: 'sticky',
            heightNum: 3,
            scrollHeight: 0,
            objs: {
                container: document.querySelector('#scroll-section-2'),
                canvas: document.querySelector('#canvasWrap'),
                sub_detail1: document.querySelector('.sub-detail1'),
                sub_img1: document.querySelector('.sub-detail1 img'),
            }, values: {
                model_set3: [ -70, 18, { start: 0.15, end: 0.3 } ],
                model_x2: [ 0, 1.3, { start: 0.4, end: 0.6 } ],
                model_y2: [ 0, Math.PI, { start: 0.4, end: 0.6 } ],
                model_z2: [ 0, Math.PI / 2, { start: 0.4, end: 0.6 } ],
                sub_detail_opacity1: [ 0, 1, { start: 0.65, end: 0.7 } ],
                sub_img_opacity1: [ 0, 1, { start: 0.7, end: 0.75 } ],
                sub_detail_opacity2: [ 1, 0, { start: 0.85, end: 0.9 } ],
                sub_img_opacity2: [ 1, 0, { start: 0.85, end: 0.9 } ],
                model_x3: [ 1.3, 0, { start: 0.85, end: 0.95 } ],
                model_y3: [ Math.PI, 0, { start: 0.85, end: 0.95 } ],
                model_z3: [ Math.PI / 2, 0, { start: 0.85, end: 0.95 } ],
                canvas_opacity: [ 1, 0, { start: 0.95, end: 0.95 } ],
                canvas_opacity1: [ 0, 1, { start: 0.95, end: 0.95 } ],
            }
        },
        {
            type: 'sticky',
            heightNum: 1,
            scrollHeight: 0,
            objs: {
                container: document.querySelector('#scroll-section-3'),
                canvas: document.querySelector('#canvasWrap1'),
            }, values: {
                canvas_opacity1: [ 0, 1, { start: 0, end: 0.0 } ],
            }
        },
    ];

    function setLayout(){
        for (let i = 0; i < sceneInfo.length; i++){
            if (sceneInfo[i].type === 'sticky') {
				sceneInfo[i].scrollHeight = sceneInfo[i].heightNum * window.innerHeight;
			} else if (sceneInfo[i].type === 'normal') {
				sceneInfo[i].scrollHeight = sceneInfo[i].objs.container.offsetHeight;
			}
            sceneInfo[i].objs.container.style.height = `${sceneInfo[i].scrollHeight}px`;
        }

        yOffset = window.pageYOffset;
        let totalScrollHeight = 0;
		for (let i = 0; i < sceneInfo.length; i++) {
			totalScrollHeight += sceneInfo[i].scrollHeight;
			if (totalScrollHeight >= yOffset) {
				currentScene = i;
				break;
			}
		}
        document.body.setAttribute('id', `show-scene-${currentScene}`);
    }

    function calcValues(values, currentYOffset){
        let rv;

        const scrollHeight = sceneInfo[currentScene].scrollHeight;
        const scrollRatio = currentYOffset / scrollHeight;

        if(values.length === 3){
            const partScrollStart = values[2].start * scrollHeight;
			const partScrollEnd = values[2].end * scrollHeight;
			const partScrollHeight = partScrollEnd - partScrollStart;

            if (currentYOffset >= partScrollStart && currentYOffset <= partScrollEnd) {
				rv = (currentYOffset - partScrollStart) / partScrollHeight * (values[1] - values[0]) + values[0];
			} else if (currentYOffset < partScrollStart) {
				rv = values[0];
			} else if (currentYOffset > partScrollEnd) {
				rv = values[1];
			}
        } else {
            rv = scrollRatio * (values[1] - values[0]) + values[0];
        }

        return rv;
    }

    const init = () => {
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 1, 500);
        camera.position.set(0, 20, 190);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(WIDTH, HEIGHT);

        document.querySelector("#canvasWrap").appendChild(renderer.domElement);

        {
            var light = new THREE.HemisphereLight(0xffffff, 0x080820, 1);
            light.position.set(100, 100, 100);
            scene.add(light);
        }
        {
            const frontLight = new THREE.DirectionalLight(
            0xffffff,
            2
            );
            frontLight.position.set(5, 5, 5);
            const backLight = new THREE.DirectionalLight(
            0xffffff,
            3
            );
            backLight.position.set(-5, 5, -5);
            const bottomLight = new THREE.DirectionalLight(
            0xffffff,
            1
            );
            bottomLight.position.set(0, -10, 0);
            scene.add(bottomLight);
            scene.add(frontLight);
            scene.add(backLight);
        }

        gltfLoadFunc("../images/iphone17.glb");
    };

    const init1 = () => {
        scene1 = new THREE.Scene();
        camera1 = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 1, 500);
        camera1.position.set(0, 20, 190);

        renderer1 = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer1.setSize(WIDTH, HEIGHT);

        document.querySelector("#canvasWrap1").appendChild(renderer1.domElement);

        controls = new OrbitControls(camera1, renderer1.domElement);
        controls.enableZoom = false;

        {
            var light = new THREE.HemisphereLight(0xffffff, 0x080820, 1);
            light.position.set(100, 100, 100);
            scene1.add(light);
        }
        {
            const frontLight = new THREE.DirectionalLight(
            0xffffff,
            2
            );
            frontLight.position.set(5, 5, 5);
            const backLight = new THREE.DirectionalLight(
            0xffffff,
            3
            );
            backLight.position.set(-5, 5, -5);
            const bottomLight = new THREE.DirectionalLight(
            0xffffff,
            1
            );
            bottomLight.position.set(0, -10, 0);
            scene1.add(bottomLight);
            scene1.add(frontLight);
            scene1.add(backLight);
        }

        gltfLoadFunc1("../images/iphone17.glb");
    };

    if (window.innerWidth <= 375) {
        WIDTH = 400;
    }

    const gltfLoadFunc = (modelName) => {
        const gltfloader = new GLTFLoader();
        gltfloader.load(
            modelName,
            (object) => {
                const modelScene = object.scene;

                let scaleNum = 0;
                if (window.innerWidth <= 480) {
                    scaleNum = 18.5;
                } else {
                    scaleNum = 27;
                }

                modelScene.scale.set(scaleNum, scaleNum, scaleNum);

                modelScene.rotation.set(0, Math.PI, 0);

                modelBody.position.set(0, 20, 0);
                modelBody.add(modelScene);
                scene.add(modelBody);

                loading.style.display = "none";
            },
            (xhr) => {
                const percent = (xhr.loaded / xhr.total) * 98;
                percentEl.innerText = `${Math.round(percent)}%`;
            },
            (error) => {
                loading.style.display = "none";
            }
        )
    }

    const gltfLoadFunc1 = (modelName) => {
        const gltfloader = new GLTFLoader();
        gltfloader.load(
            modelName,
            (object) => {
                const modelScene = object.scene;

                let scaleNum = 0;
                if (window.innerWidth <= 480) {
                    scaleNum = 22;
                } else {
                    scaleNum = 27;
                }
                modelScene.scale.set(scaleNum, scaleNum, scaleNum);

                modelScene.rotation.set(0, Math.PI, 0);

                modelBody1.position.set(0, 0, 0);
                modelBody1.add(modelScene);
                scene1.add(modelBody1);
            }
        )
    }

    const animate = () => {
        renderer.render(scene, camera);
        renderer1.render(scene1, camera1);

        requestAnimationFrame(animate);
    };

    const scrollFunc = () => {
        scrollTop = window.scrollY;
    };

    function playAnimation(){
        const objs = sceneInfo[currentScene].objs;
		const values = sceneInfo[currentScene].values;
        const currentYOffset = yOffset - prevScrollHeight;
        const scrollHeight = sceneInfo[currentScene].scrollHeight;
        const scrollRatio = currentYOffset / scrollHeight;

        switch (currentScene){
            case 0:
                
                if (scrollRatio <= 0.2) {
                    objs.canvas.classList.remove('active');
                    controls.update();
                } else if (scrollRatio <= 0.5) {
                    objs.canvas.classList.add('active');
                    modelBody.position.set(0, `${calcValues(values.model_set, currentYOffset)}`, 0);
                    modelBody.rotation.set(0, 0, 0);
                } else if (scrollRatio <= 0.9) {
                    modelBody.position.set(0, 20, 0);
                    modelBody.rotation.set(0, `${calcValues(values.model_y, currentYOffset)}`, 0);
                } else if (scrollRatio <= 1) {
                    modelBody.rotation.set(0, 0, 0);
                }
            break;
            case 1:
                if (scrollRatio <= 0.3) {
                    modelBody.position.set(0, `${calcValues(values.model_set1, currentYOffset)}`, 0);
                } else if (scrollRatio <= 0.35) {
                    modelBody.position.set(0, -70, 0);
                    objs.sub_detail.style.opacity = 0;
                    objs.sub_img.style.opacity = 0;
                }  else if (scrollRatio <= 0.55) {
                    modelBody.position.set(0, `${calcValues(values.model_set2, currentYOffset)}`, 0);
                    modelBody.rotation.set(0, 0, 0);
                } else if (scrollRatio <= 0.8) {
                    modelBody.rotation.set(`${calcValues(values.model_x1, currentYOffset)}`, `${calcValues(values.model_y1, currentYOffset)}`, `${calcValues(values.model_z1, currentYOffset)}`);
                    objs.sub_detail.style.opacity = calcValues(values.sub_detail_opacity, currentYOffset);
                    objs.sub_img.style.opacity = calcValues(values.sub_img_opacity, currentYOffset);
                } else if (scrollRatio <= 1) {
                    modelBody.position.set(0, 20, 0);
                    modelBody.rotation.set(1.4, Math.PI, -Math.PI / 2);
                    objs.canvas.style.transform = `translate(-50%, ${calcValues(values.canvas_translateY, currentYOffset)}%)`;
                    objs.sub_detail.style.transform = `translate(-50%, ${calcValues(values.sub_detail_translateY, currentYOffset)}%)`;
                } 
            break;
            case 2:
                sceneInfo[1].objs.sub_detail.style.opacity = 0;
                sceneInfo[1].objs.sub_img.style.opacity = 0;
                controls.reset();
                
                if (scrollRatio <= 0.1) {
                    modelBody.position.set(0, 200, 0);
                    modelBody.rotation.set(0, 0, 0);
                } else if (scrollRatio <= 0.15) {
                    objs.canvas.style.transform = `translate(-50%, -50%)`;
                    modelBody.position.set(0, -70, 0);
                    objs.sub_detail1.style.opacity = 0;
                    objs.sub_img1.style.opacity = 0;
                } else if (scrollRatio <= 0.35) {
                    modelBody.position.set(0, `${calcValues(values.model_set3, currentYOffset)}`, 0);
                } else if (scrollRatio <= 0.8) {
                    modelBody.rotation.set(`${calcValues(values.model_x2, currentYOffset)}`, `${calcValues(values.model_y2, currentYOffset)}`, `${calcValues(values.model_z2, currentYOffset)}`);
                    objs.sub_detail1.style.opacity = calcValues(values.sub_detail_opacity1, currentYOffset);
                    objs.sub_img1.style.opacity = calcValues(values.sub_img_opacity1, currentYOffset);
                }  else if (scrollRatio <= 1) {
                    objs.sub_detail1.style.opacity = calcValues(values.sub_detail_opacity2, currentYOffset);
                    objs.sub_img1.style.opacity = calcValues(values.sub_img_opacity2, currentYOffset);
                    objs.canvas.style.opacity = calcValues(values.canvas_opacity, currentYOffset);
                    sceneInfo[3].objs.canvas.style.opacity = calcValues(values.canvas_opacity1, currentYOffset);
                    modelBody.rotation.set(`${calcValues(values.model_x3, currentYOffset)}`, `${calcValues(values.model_y3, currentYOffset)}`, `${calcValues(values.model_z3, currentYOffset)}`);
                }
            break;
            case 3:
                sceneInfo[2].objs.sub_detail1.style.opacity = 0;
                sceneInfo[2].objs.sub_img1.style.opacity = 0;
                modelBody1.position.set(0, 0, 0);
                objs.canvas.style.opacity = calcValues(values.canvas_opacity1, currentYOffset);
            break;
        }
    }

    function scrollLoop(){
        enterNewScene = false;
        prevScrollHeight = 0;
        for (let i = 0; i < currentScene; i++) {
			prevScrollHeight += sceneInfo[i].scrollHeight;
		}

        if (yOffset < prevScrollHeight + sceneInfo[currentScene].scrollHeight) {
			document.body.classList.remove('scroll-effect-end');
		}

        if (yOffset > prevScrollHeight + sceneInfo[currentScene].scrollHeight){
            enterNewScene = true;
            if (currentScene === sceneInfo.length -1) {
                document.body.classList.add('scroll-effect-end');
            }
            if (currentScene < sceneInfo.length -1) {
                currentScene++;
            }
            document.body.setAttribute('id', `show-scene-${currentScene}`);
        }

        if (yOffset < prevScrollHeight){
            enterNewScene = true;
            if (currentScene === 0) return;
            currentScene--;
            document.body.setAttribute('id', `show-scene-${currentScene}`);
        }

        if (enterNewScene) return;

        playAnimation();
    }

    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    window.addEventListener('load', () => {
        document.body.classList.remove('before-load');
        window.scrollTo(0, 0);

        setLayout();

        init();
        init1();
        animate();

        let tempYOffset = yOffset;
		let tempScrollCount = 0;
		if (yOffset > 0) {
			let siId = setInterval(() => {
				window.scrollTo(0, tempYOffset);
				tempYOffset -= 5;
	
				if (tempScrollCount > 20) {
					clearInterval(siId);
				}
				tempScrollCount++;
			}, 20);
		}

        window.addEventListener('scroll', () => {
            yOffset = window.pageYOffset;
            scrollLoop();
            scrollFunc();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) {
                window.location.reload();
            }
        });

        window.addEventListener('orientationchange', () => {
            window.scrollTo(0, 0);
            setTimeout(() => {
                window.location.reload();
            }, 500);
        });
    });
})();
