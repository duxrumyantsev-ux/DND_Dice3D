// Основные переменные
let scene, camera, renderer, world;
let selectedDice = [];
let isRolling = false;
let diceMeshes = [];
let diceBodies = [];

// Объединяем конфигурации всех кубиков
const diceConfig = {
    ...diceConfigStandard,
    ...diceConfigD10,
    ...diceConfigD12
};

// Универсальная функция создания кубиков
function createDice(type, x = 0, y = 10, z = 0) {
    switch(type) {
        case 'd10':
            return createDiceD10(type, x, y, z);
        case 'd12':
            return createDiceD12(type, x, y, z);
        default:
            return createDiceStandard(type, x, y, z);
    }
}

// Универсальная функция определения значения кубика
function getDiceValue(dice) {
    switch(dice.type) {
        case 'd10':
            return getDiceValueD10(dice);
        case 'd12':
            return getDiceValueD12(dice);
        default:
            return getDiceValueStandard(dice);
    }
}

// Инициализация сцены
function initScene() {
    // Создание сцены
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1b2a);
    
    // Создание камеры с видом сверху
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 35, 0);
    camera.lookAt(0, 0, 0);
    camera.up.set(0, 0, -1);
    
    // Создание рендерера
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth - 250, window.innerHeight - 100);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('scene').appendChild(renderer.domElement);
    
    // Добавление освещения
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Добавляем дополнительный свет для лучшей видимости цифр
    const pointLight = new THREE.PointLight(0xffffff, 1.5, 100);
    pointLight.position.set(0, 15, 0);
    scene.add(pointLight);
    
    // Создание пола
    const floorGeometry = new THREE.PlaneGeometry(50, 50);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a4d69,
        roughness: 0.8,
        metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // Добавляем сетку для визуализации стола
    const gridHelper = new THREE.GridHelper(50, 25, 0x415a77, 0x1b263b);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
    
    // Создание физического мира
    world = new CANNON.World();
    world.gravity.set(0, -50, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;
    
    // Создание физического пола
    const floorShape = new CANNON.Plane();
    const floorBody = new CANNON.Body({ mass: 0 });
    floorBody.addShape(floorShape);
    floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(floorBody);
    
    // Создание ограничивающих стен
    createWalls();
    
    // Обработчик изменения размера окна
    window.addEventListener('resize', onWindowResize);
    
    // Обработчик колесика мыши для приближения/отдаления
    renderer.domElement.addEventListener('wheel', onMouseWheel);
    
    // Обновляем статус
    document.getElementById('debug').textContent = 'Статус: Сцена загружена';
}

// Создание ограничивающих стен
function createWalls() {
    const wallHeight = 10;
    const wallThickness = 1;
    const tableSize = 50;
    
    const wallMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x415a77,
        transparent: true,
        opacity: 0.3
    });
    
    const wallsConfig = [
        { position: [0, wallHeight/2, -tableSize/2], size: [tableSize, wallHeight, wallThickness] },
        { position: [0, wallHeight/2, tableSize/2], size: [tableSize, wallHeight, wallThickness] },
        { position: [-tableSize/2, wallHeight/2, 0], size: [wallThickness, wallHeight, tableSize] },
        { position: [tableSize/2, wallHeight/2, 0], size: [wallThickness, wallHeight, tableSize] }
    ];
    
    wallsConfig.forEach(wallConfig => {
        const wallGeometry = new THREE.BoxGeometry(...wallConfig.size);
        const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
        wallMesh.position.set(...wallConfig.position);
        scene.add(wallMesh);
        
        const wallShape = new CANNON.Box(new CANNON.Vec3(
            wallConfig.size[0] / 2,
            wallConfig.size[1] / 2,
            wallConfig.size[2] / 2
        ));
        const wallBody = new CANNON.Body({ mass: 0 });
        wallBody.addShape(wallShape);
        wallBody.position.set(...wallConfig.position);
        world.addBody(wallBody);
    });
}

// Бросок кубиков
function rollDice() {
    if (isRolling || selectedDice.length === 0) return;
    
    isRolling = true;
    document.getElementById('roll-button').disabled = true;
    document.getElementById('result-values').textContent = '';
    document.getElementById('total-value').textContent = '0';
    document.getElementById('debug').textContent = 'Статус: Бросаем кубики...';
    
    // Очистка предыдущих кубиков
    diceMeshes.forEach(dice => {
        scene.remove(dice.mesh);
        world.removeBody(dice.body);
    });
    diceMeshes = [];
    diceBodies = [];
    
    // Создание новых кубиков
    const positions = generatePositions(selectedDice.length);
    
    selectedDice.forEach((diceType, index) => {
        const pos = positions[index];
        const dice = createDice(diceType, pos.x, pos.y, pos.z);
        
        // Добавляем кубик в сцену
        scene.add(dice.mesh);
        
        diceMeshes.push(dice);
        diceBodies.push(dice.body);
        
        // Применение случайной силы для броска
        const force = 20 + Math.random() * 10;
        dice.body.applyImpulse(
            new CANNON.Vec3(
                (Math.random() - 0.5) * force,
                force,
                (Math.random() - 0.5) * force
            ),
            new CANNON.Vec3(0, 0, 0)
        );
        
        // Случайное вращение
        dice.body.angularVelocity.set(
            Math.random() * 10,
            Math.random() * 10,
            Math.random() * 10
        );
    });
}

// Генерация позиций для кубиков
function generatePositions(count) {
    const positions = [];
    const radius = 8;
    
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        positions.push({ x: x, y: 20, z: z });
    }
    
    return positions;
}

// Проверка, остановились ли кубики
function checkDiceStopped() {
    if (!isRolling) return;
    
    let allStopped = true;
    
    for (let i = 0; i < diceBodies.length; i++) {
        const body = diceBodies[i];
        const velocity = body.velocity.length();
        const angularVelocity = body.angularVelocity.length();
        
        if (velocity > 0.2 || angularVelocity > 0.2) {
            allStopped = false;
            break;
        }
    }
    
    if (allStopped) {
        // Все кубики остановились, вычисляем результаты
        const results = [];
        let total = 0;
        
        for (let i = 0; i < diceMeshes.length; i++) {
            const value = getDiceValue(diceMeshes[i]);
            results.push(value);
            total += value;
            diceMeshes[i].mesh.userData.value = value;
        }
        
        // Отображаем результаты
        displayResults(results, total);
        isRolling = false;
        document.getElementById('roll-button').disabled = false;
        document.getElementById('debug').textContent = 'Статус: Готов к броску';
    }
}

// Отображение результатов
function displayResults(results, total) {
    const resultElements = results.map(result => 
        `<span class="dice-result">${result}</span>`
    ).join(' + ');
    
    document.getElementById('result-values').innerHTML = resultElements;
    document.getElementById('total-value').textContent = total;
}

// Обработчик изменения размера окна
function onWindowResize() {
    camera.aspect = (window.innerWidth - 250) / (window.innerHeight - 100);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth - 250, window.innerHeight - 100);
}

// Обработчик колесика мыши
function onMouseWheel(event) {
    event.preventDefault();
    const delta = event.deltaY * 0.01;
    camera.position.y = Math.max(15, Math.min(60, camera.position.y - delta));
    camera.lookAt(0, 0, 0);
}

// Анимация
function animate() {
    requestAnimationFrame(animate);
    
    // Обновление физики
    world.step(1/60);
    
    // Синхронизация 3D объектов с физическими телами
    for (let i = 0; i < diceMeshes.length; i++) {
        diceMeshes[i].mesh.position.copy(diceMeshes[i].body.position);
        diceMeshes[i].mesh.quaternion.copy(diceMeshes[i].body.quaternion);
    }
    
    // Проверка остановки кубиков
    checkDiceStopped();
    
    renderer.render(scene, camera);
}

// Инициализация UI
function initUI() {
    // Выбор типа кубика
    const diceOptions = document.querySelectorAll('.dice-option');
    let selectedType = 'd8';
    
    diceOptions.forEach(option => {
        option.addEventListener('click', () => {
            diceOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            selectedType = option.dataset.type;
        });
    });
    
    // Добавление кубика
    document.getElementById('add-dice').addEventListener('click', () => {
        selectedDice.push(selectedType);
        updateSelectedDiceList();
        document.getElementById('roll-button').disabled = false;
    });
    
    // Очистка всех кубиков
    document.getElementById('clear-dice').addEventListener('click', () => {
        selectedDice = [];
        updateSelectedDiceList();
        document.getElementById('roll-button').disabled = true;
        document.getElementById('result-values').textContent = '';
        document.getElementById('total-value').textContent = '0';
    });
    
    // Бросок кубиков
    document.getElementById('roll-button').addEventListener('click', rollDice);
}

// Обновление списка выбранных кубиков
function updateSelectedDiceList() {
    const selectedDiceContainer = document.getElementById('selected-dice');
    selectedDiceContainer.innerHTML = '';
    
    const diceCount = {};
    selectedDice.forEach(type => {
        diceCount[type] = (diceCount[type] || 0) + 1;
    });
    
    for (const [type, count] of Object.entries(diceCount)) {
        const item = document.createElement('div');
        item.className = 'selected-item';
        item.innerHTML = `
            <span>${type.toUpperCase()} x${count}</span>
            <span class="remove-dice" data-type="${type}">Удалить</span>
        `;
        selectedDiceContainer.appendChild(item);
    }
    
    // Добавляем обработчики для кнопок удаления
    document.querySelectorAll('.remove-dice').forEach(button => {
        button.addEventListener('click', (e) => {
            const typeToRemove = e.target.dataset.type;
            const index = selectedDice.indexOf(typeToRemove);
            if (index !== -1) {
                selectedDice.splice(index, 1);
                updateSelectedDiceList();
                document.getElementById('roll-button').disabled = selectedDice.length === 0;
            }
        });
    });
}

// Инициализация приложения
function init() {
    try {
        initScene();
        initUI();
        animate();
    } catch (error) {
        console.error('Ошибка инициализации:', error);
        document.getElementById('debug').textContent = `Ошибка инициализации: ${error.message}`;
    }
}

// Запуск приложения
init();