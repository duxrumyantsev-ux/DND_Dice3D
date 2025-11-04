// Основные переменные
let scene, camera, renderer, world;
let selectedDice = [];
let isRolling = false;
let diceMeshes = [];
let diceBodies = [];

// Элементы DOM
let selectedDiceContainer;
let rollButton;

// Функция для вычисления правильных центров и нормалей для икосаэдра
function calculateIcosahedronFaces() {
    const t = (1 + Math.sqrt(5)) / 2; // Золотое сечение
    
    // 12 вершин икосаэдра
    const vertices = [
        new THREE.Vector3(-1, t, 0),
        new THREE.Vector3(1, t, 0),
        new THREE.Vector3(-1, -t, 0),
        new THREE.Vector3(1, -t, 0),
        new THREE.Vector3(0, -1, t),
        new THREE.Vector3(0, 1, t),
        new THREE.Vector3(0, -1, -t),
        new THREE.Vector3(0, 1, -t),
        new THREE.Vector3(t, 0, -1),
        new THREE.Vector3(t, 0, 1),
        new THREE.Vector3(-t, 0, -1),
        new THREE.Vector3(-t, 0, 1)
    ];
    
    // Нормализуем вершины к единичной сфере
    vertices.forEach(v => v.normalize());
    
    // 20 граней икосаэдра
    const faces = [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    
    // Вычисляем центры и нормали для каждой грани
    const faceCenters = [];
    const faceNormals = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const v1 = vertices[face[0]];
        const v2 = vertices[face[1]];
        const v3 = vertices[face[2]];
        
        // Центр грани - среднее арифметическое вершин
        const center = new THREE.Vector3()
            .add(v1)
            .add(v2)
            .add(v3)
            .multiplyScalar(1/3);
        
        // Нормаль грани - нормализованное векторное произведение
        const normal = new THREE.Vector3()
            .crossVectors(
                new THREE.Vector3().subVectors(v2, v1),
                new THREE.Vector3().subVectors(v3, v1)
            )
            .normalize();
        
        // Убедимся, что нормаль направлена наружу
        if (center.dot(normal) < 0) {
            normal.multiplyScalar(-1);
        }
        
        faceCenters.push(center);
        faceNormals.push(normal);
    }
    
    return { faceCenters, faceNormals };
}

// Функция для вычисления правильных центров и нормалей для тетраэдра
function calculateTetrahedronFaces() {
    // Вершины тетраэдра
    const vertices = [
        new THREE.Vector3(1, 1, 1),
        new THREE.Vector3(-1, -1, 1),
        new THREE.Vector3(-1, 1, -1),
        new THREE.Vector3(1, -1, -1)
    ];
    
    // Нормализуем вершины к единичной сфере
    vertices.forEach(v => v.normalize());
    
    // Грани тетраэдра
    const faces = [
        [0, 1, 2],
        [0, 2, 3],
        [0, 3, 1],
        [1, 3, 2]
    ];
    
    // Вычисляем центры и нормали для каждой грани
    const faceCenters = [];
    const faceNormals = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const v1 = vertices[face[0]];
        const v2 = vertices[face[1]];
        const v3 = vertices[face[2]];
        
        // Центр грани - среднее арифметическое вершин
        const center = new THREE.Vector3()
            .add(v1)
            .add(v2)
            .add(v3)
            .multiplyScalar(1/3);
        
        // Нормаль грани - нормализованное векторное произведение
        const normal = new THREE.Vector3()
            .crossVectors(
                new THREE.Vector3().subVectors(v2, v1),
                new THREE.Vector3().subVectors(v3, v1)
            )
            .normalize();
        
        // Убедимся, что нормаль направлена наружу
        if (center.dot(normal) < 0) {
            normal.multiplyScalar(-1);
        }
        
        faceCenters.push(center);
        faceNormals.push(normal);
    }
    
    return { faceCenters, faceNormals };
}

// Функция для вычисления правильных центров и нормалей для пятиугольной бипирамиды (D10)
function calculatePentagonalBipyramidFaces() {
    // Вершины пятиугольной бипирамиды
    const vertices = [];
    
    // Верхняя и нижняя вершины
    vertices.push(new THREE.Vector3(0, 1, 0));   // 0 - верхняя вершина
    vertices.push(new THREE.Vector3(0, -1, 0));  // 1 - нижняя вершина
    
    // Пятиугольник в средней плоскости
    for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5;
        const x = Math.cos(angle) * 0.8;
        const z = Math.sin(angle) * 0.8;
        vertices.push(new THREE.Vector3(x, 0, z)); // 2-6
    }
    
    // Грани пятиугольной бипирамиды (10 треугольников)
    const faces = [
        // Верхняя пирамида
        [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 2],
        // Нижняя пирамида  
        [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 6, 5], [1, 2, 6]
    ];
    
    // Вычисляем центры и нормали для каждой грани
    const faceCenters = [];
    const faceNormals = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const v1 = vertices[face[0]];
        const v2 = vertices[face[1]];
        const v3 = vertices[face[2]];
        
        // Центр грани - среднее арифметическое вершин
        const center = new THREE.Vector3()
            .add(v1)
            .add(v2)
            .add(v3)
            .multiplyScalar(1/3);
        
        // Нормаль грани - нормализованное векторное произведение
        const normal = new THREE.Vector3()
            .crossVectors(
                new THREE.Vector3().subVectors(v2, v1),
                new THREE.Vector3().subVectors(v3, v1)
            )
            .normalize();
        
        // Убедимся, что нормаль направлена наружу
        if (center.dot(normal) < 0) {
            normal.multiplyScalar(-1);
        }
        
        faceCenters.push(center);
        faceNormals.push(normal);
    }
    
    return { faceCenters, faceNormals };
}

// Вычисление центров граней для додекаэдра - ИСПРАВЛЕННАЯ ФОРМУЛА
function calculateDodecahedronFaceCenters() {
    const phi = (1 + Math.sqrt(5)) / 2; // Золотое сечение
    const invPhi = 1 / phi;
    
    // Вершины додекаэдра (на единичной сфере)
    const vertices = [
        new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, -1),
        new THREE.Vector3(1, -1, 1), new THREE.Vector3(1, -1, -1),
        new THREE.Vector3(-1, 1, 1), new THREE.Vector3(-1, 1, -1),
        new THREE.Vector3(-1, -1, 1), new THREE.Vector3(-1, -1, -1),
        new THREE.Vector3(0, invPhi, phi), new THREE.Vector3(0, invPhi, -phi),
        new THREE.Vector3(0, -invPhi, phi), new THREE.Vector3(0, -invPhi, -phi),
        new THREE.Vector3(invPhi, phi, 0), new THREE.Vector3(invPhi, -phi, 0),
        new THREE.Vector3(-invPhi, phi, 0), new THREE.Vector3(-invPhi, -phi, 0),
        new THREE.Vector3(phi, 0, invPhi), new THREE.Vector3(phi, 0, -invPhi),
        new THREE.Vector3(-phi, 0, invPhi), new THREE.Vector3(-phi, 0, -invPhi)
    ];
    
    // Нормализуем вершины к единичной сфере
    vertices.forEach(v => v.normalize());
    
    // Грани додекаэдра (пятиугольники) - правильный порядок, соответствующий faceNormals
    const faces = [
        [0, 8, 10, 2, 16],   // соответствует нормали (0, 0.8507, 0.5257)
        [0, 16, 18, 1, 12],  // соответствует нормали (0, 0.8507, -0.5257)
        [0, 12, 4, 14, 8],   // соответствует нормали (0, -0.8507, 0.5257)
        [3, 19, 7, 6, 11],   // соответствует нормали (0, -0.8507, -0.5257)
        [3, 11, 17, 2, 10],  // соответствует нормали (0.8507, 0.5257, 0)
        [3, 10, 8, 14, 19],  // соответствует нормали (0.8507, -0.5257, 0)
        [5, 13, 1, 18, 15],  // соответствует нормали (-0.8507, 0.5257, 0)
        [5, 15, 6, 7, 9],    // соответствует нормали (-0.8507, -0.5257, 0)
        [5, 9, 11, 17, 13],  // соответствует нормали (0.5257, 0, 0.8507)
        [12, 1, 13, 17, 16], // соответствует нормали (0.5257, 0, -0.8507)
        [14, 4, 15, 18, 19], // соответствует нормали (-0.5257, 0, 0.8507)
        [2, 17, 13, 1, 16]   // соответствует нормали (-0.5257, 0, -0.8507)
    ];
    
    const faceCenters = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const center = new THREE.Vector3();
        
        // Суммируем все вершины грани
        face.forEach(vertexIndex => {
            center.add(vertices[vertexIndex]);
        });
        
        // Делим на количество вершин, чтобы получить центр
        center.divideScalar(face.length);
        
        // Нормализуем к единичной сфере
        center.normalize();
        
        faceCenters.push(center);
    }
    
    return faceCenters;
}

// Вычисляем правильные грани для многогранников
const icosahedronFaces = calculateIcosahedronFaces();
const tetrahedronFaces = calculateTetrahedronFaces();
const pentagonalBipyramidFaces = calculatePentagonalBipyramidFaces();
const dodecahedronFaceCenters = calculateDodecahedronFaceCenters();

// Конфигурация кубиков
const diceConfig = {
    d4: {
        size: 3.0,
        faces: 4,
        faceValues: [1, 2, 3, 4],
        faceCenters: tetrahedronFaces.faceCenters,
        faceNormals: tetrahedronFaces.faceNormals,
        // Для D4 добавляем информацию о вершинах
        vertices: [
            new THREE.Vector3(1, 1, 1).normalize(),
            new THREE.Vector3(-1, -1, 1).normalize(),
            new THREE.Vector3(-1, 1, -1).normalize(),
            new THREE.Vector3(1, -1, -1).normalize()
        ],
        // Какая вершина соответствует какой цифре
        vertexValues: [1, 2, 3, 4]
    },
    d6: {
        size: 2.5,
        faces: 6,
        faceValues: [1, 2, 3, 4, 5, 6],
        // Центры граней куба
        faceCenters: [
            new THREE.Vector3(0, 0, 1),   // 1
            new THREE.Vector3(1, 0, 0),   // 2
            new THREE.Vector3(0, 0, -1),  // 3
            new THREE.Vector3(-1, 0, 0),  // 4
            new THREE.Vector3(0, 1, 0),   // 5
            new THREE.Vector3(0, -1, 0)   // 6
        ],
        // Нормали для куба
        faceNormals: [
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(0, 0, -1),
            new THREE.Vector3(-1, 0, 0),
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(0, -1, 0)
        ]
    },
    d8: {
        size: 3.0,
        faces: 8,
        faceValues: [1, 2, 3, 4, 5, 6, 7, 8],
        // Центры треугольных граней октаэдра
        faceCenters: [
            new THREE.Vector3(0.333, 0.333, 0.333),    // 1
            new THREE.Vector3(-0.333, 0.333, 0.333),   // 2
            new THREE.Vector3(0.333, -0.333, 0.333),   // 3
            new THREE.Vector3(-0.333, -0.333, 0.333),  // 4
            new THREE.Vector3(0.333, 0.333, -0.333),   // 5
            new THREE.Vector3(-0.333, 0.333, -0.333),  // 6
            new THREE.Vector3(0.333, -0.333, -0.333),  // 7
            new THREE.Vector3(-0.333, -0.333, -0.333)  // 8
        ],
        // Нормали для октаэдра
        faceNormals: [
            new THREE.Vector3(0.577, 0.577, 0.577),
            new THREE.Vector3(-0.577, 0.577, 0.577),
            new THREE.Vector3(0.577, -0.577, 0.577),
            new THREE.Vector3(-0.577, -0.577, 0.577),
            new THREE.Vector3(0.577, 0.577, -0.577),
            new THREE.Vector3(-0.577, 0.577, -0.577),
            new THREE.Vector3(0.577, -0.577, -0.577),
            new THREE.Vector3(-0.577, -0.577, -0.577)
        ]
    },
    d10: {
        size: 2.5,
        faces: 10,
        faceValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        faceCenters: pentagonalBipyramidFaces.faceCenters,
        faceNormals: pentagonalBipyramidFaces.faceNormals
    },
    d12: {
        size: 2.2,
        faces: 12,
        faceValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        // Правильные нормали для додекаэдра
        faceNormals: [
            new THREE.Vector3(0, 0.8507, 0.5257),
            new THREE.Vector3(0, 0.8507, -0.5257),
            new THREE.Vector3(0, -0.8507, 0.5257),
            new THREE.Vector3(0, -0.8507, -0.5257),
            new THREE.Vector3(0.8507, 0.5257, 0),
            new THREE.Vector3(0.8507, -0.5257, 0),
            new THREE.Vector3(-0.8507, 0.5257, 0),
            new THREE.Vector3(-0.8507, -0.5257, 0),
            new THREE.Vector3(0.5257, 0, 0.8507),
            new THREE.Vector3(0.5257, 0, -0.8507),
            new THREE.Vector3(-0.5257, 0, 0.8507),
            new THREE.Vector3(-0.5257, 0, -0.8507)
        ],
        // Вычисленные центры граней
        faceCenters: dodecahedronFaceCenters
    },
    d20: {
        size: 2.5,
        faces: 20,
        faceValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
        faceCenters: icosahedronFaces.faceCenters,
        faceNormals: icosahedronFaces.faceNormals
    }
};

// Создание текстуры с цифрой
function createNumberTexture(number, size = 128) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    
    // Прозрачный фон
    context.clearRect(0, 0, size, size);
    
    // Белый текст с черной обводкой для лучшей видимости
    context.strokeStyle = '#000000';
    context.lineWidth = 3;
    context.strokeText(number, size / 2, size / 2);
    
    context.fillStyle = '#FFFFFF';
    context.font = `Bold ${size * 0.5}px Arial`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(number, size / 2, size / 2);
    
    return new THREE.CanvasTexture(canvas);
}

// Создание кубика с цифрами и золотыми границами
function createDice(type, x = 0, y = 10, z = 0) {
    const config = diceConfig[type];
    
    // Создаем группу для кубика
    const diceGroup = new THREE.Group();
    
    // Создание геометрии кубика
    let geometry;
    if (type === 'd4') {
        geometry = new THREE.TetrahedronGeometry(config.size);
    } else if (type === 'd6') {
        geometry = new THREE.BoxGeometry(config.size, config.size, config.size);
    } else if (type === 'd8') {
        geometry = new THREE.OctahedronGeometry(config.size);
    } else if (type === 'd10') {
        // Создаем пятиугольную бипирамиду для D10
        geometry = createPentagonalBipyramidGeometry(config.size);
    } else if (type === 'd12') {
        geometry = new THREE.DodecahedronGeometry(config.size);
    } else {
        // Используем икосаэдр для D20
        geometry = new THREE.IcosahedronGeometry(config.size);
    }
    
    // Создание материала кубика - ЧЕРНЫЙ
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x000000,
        roughness: 0.3,
        metalness: 0.1
    });
    
    // Создание меша кубика
    const diceMesh = new THREE.Mesh(geometry, material);
    diceMesh.castShadow = true;
    diceGroup.add(diceMesh);
    
    // Добавляем золотые границы на ребра
    addGoldenEdges(diceGroup, geometry, type);
    
    // Добавляем цифры на грани - отдельные функции для каждого типа кубика
    if (type === 'd4') {
        addNumbersToD4(diceGroup, type);
    } else if (type === 'd6') {
        addNumbersToD6(diceGroup, type);
    } else if (type === 'd8') {
        addNumbersToD8(diceGroup, type);
    } else if (type === 'd10') {
        addNumbersToD10(diceGroup, type);
    } else if (type === 'd12') {
        addNumbersToD12(diceGroup, type);
    } else {
        addNumbersToD20(diceGroup, type);
    }
    
    // Позиционируем всю группу
    diceGroup.position.set(x, y, z);
    
    // Создание физического тела
    let diceShape;
    if (type === 'd4') {
        // Для тетраэдра создаем ConvexPolyhedron
        const vertices = [
            new CANNON.Vec3(1, 1, 1),
            new CANNON.Vec3(-1, -1, 1),
            new CANNON.Vec3(-1, 1, -1),
            new CANNON.Vec3(1, -1, -1)
        ];
        
        // Нормализуем и масштабируем вершины
        const normalizeFactor = 1 / Math.sqrt(3);
        vertices.forEach(vertex => {
            vertex.x = vertex.x * normalizeFactor * config.size;
            vertex.y = vertex.y * normalizeFactor * config.size;
            vertex.z = vertex.z * normalizeFactor * config.size;
        });
        
        // Грани тетраэдра
        const faces = [
            [0, 1, 2],
            [0, 2, 3],
            [0, 3, 1],
            [1, 3, 2]
        ];
        
        diceShape = new CANNON.ConvexPolyhedron(vertices, faces);
    } else if (type === 'd6') {
        // Для куба создаем Box
        diceShape = new CANNON.Box(new CANNON.Vec3(config.size / 2, config.size / 2, config.size / 2));
    } else if (type === 'd8') {
        // Для октаэдра создаем ConvexPolyhedron
        diceShape = new CANNON.ConvexPolyhedron([
            new CANNON.Vec3(1, 0, 0), new CANNON.Vec3(0, 1, 0), new CANNON.Vec3(0, 0, 1),
            new CANNON.Vec3(-1, 0, 0), new CANNON.Vec3(0, -1, 0), new CANNON.Vec3(0, 0, -1),
            new CANNON.Vec3(0.707, 0.707, 0), new CANNON.Vec3(-0.707, 0.707, 0)
        ]);
    } else if (type === 'd10') {
        // Для пятиугольной бипирамиды создаем ConvexPolyhedron
        const vertices = [
            new CANNON.Vec3(0, 1, 0),    // Верхняя вершина
            new CANNON.Vec3(0, -1, 0)    // Нижняя вершина
        ];
        
        // Пятиугольник в средней плоскости
        for (let i = 0; i < 5; i++) {
            const angle = (i * 2 * Math.PI) / 5;
            const x = Math.cos(angle) * 0.8;
            const z = Math.sin(angle) * 0.8;
            vertices.push(new CANNON.Vec3(x, 0, z));
        }
        
        // Масштабируем вершины
        vertices.forEach(vertex => {
            vertex.x *= config.size;
            vertex.y *= config.size;
            vertex.z *= config.size;
        });
        
        // Грани пятиугольной бипирамиды
        const faces = [
            [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 2],
            [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 6, 5], [1, 2, 6]
        ];
        
        diceShape = new CANNON.ConvexPolyhedron(vertices, faces);
    } else if (type === 'd12') {
        // Для додекаэдра создаем ConvexPolyhedron
        const phi = (1 + Math.sqrt(5)) / 2;
        const invPhi = 1 / phi;
        
        const vertices = [
            new CANNON.Vec3(1, 1, 1), new CANNON.Vec3(1, 1, -1),
            new CANNON.Vec3(1, -1, 1), new CANNON.Vec3(1, -1, -1),
            new CANNON.Vec3(-1, 1, 1), new CANNON.Vec3(-1, 1, -1),
            new CANNON.Vec3(-1, -1, 1), new CANNON.Vec3(-1, -1, -1),
            new CANNON.Vec3(0, invPhi, phi), new CANNON.Vec3(0, invPhi, -phi),
            new CANNON.Vec3(0, -invPhi, phi), new CANNON.Vec3(0, -invPhi, -phi),
            new CANNON.Vec3(invPhi, phi, 0), new CANNON.Vec3(invPhi, -phi, 0),
            new CANNON.Vec3(-invPhi, phi, 0), new CANNON.Vec3(-invPhi, -phi, 0),
            new CANNON.Vec3(phi, 0, invPhi), new CANNON.Vec3(phi, 0, -invPhi),
            new CANNON.Vec3(-phi, 0, invPhi), new CANNON.Vec3(-phi, 0, -invPhi)
        ];
        
        // Масштабируем вершины
        vertices.forEach(vertex => {
            vertex.x *= config.size / Math.sqrt(3);
            vertex.y *= config.size / Math.sqrt(3);
            vertex.z *= config.size / Math.sqrt(3);
        });
        
        diceShape = new CANNON.ConvexPolyhedron(vertices);
    } else {
        // Для икосаэдра создаем ConvexPolyhedron
        diceShape = new CANNON.ConvexPolyhedron();
    }
    
    const diceBody = new CANNON.Body({
        mass: 1,
        shape: diceShape,
        position: new CANNON.Vec3(x, y, z),
        material: new CANNON.Material({ friction: 0.1, restitution: 0.3 })
    });
    
    // Добавляем случайное вращение для реалистичности
    diceBody.angularVelocity.set(
        Math.random() * 10 - 5,
        Math.random() * 10 - 5,
        Math.random() * 10 - 5
    );
    
    return { diceGroup, diceBody, type };
}

// Создание геометрии пятиугольной бипирамиды для D10
function createPentagonalBipyramidGeometry(size) {
    const vertices = [];
    const faces = [];
    
    // Верхняя и нижняя вершины
    vertices.push(new THREE.Vector3(0, size, 0));    // 0 - верхняя вершина
    vertices.push(new THREE.Vector3(0, -size, 0));   // 1 - нижняя вершина
    
    // Пятиугольник в средней плоскости
    for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5;
        const x = Math.cos(angle) * size * 0.8;
        const z = Math.sin(angle) * size * 0.8;
        vertices.push(new THREE.Vector3(x, 0, z)); // 2-6
    }
    
    // Грани пятиугольной бипирамиды (10 треугольников)
    // Верхняя пирамида
    faces.push([0, 2, 3]);
    faces.push([0, 3, 4]);
    faces.push([0, 4, 5]);
    faces.push([0, 5, 6]);
    faces.push([0, 6, 2]);
    
    // Нижняя пирамида  
    faces.push([1, 3, 2]);
    faces.push([1, 4, 3]);
    faces.push([1, 5, 4]);
    faces.push([1, 6, 5]);
    faces.push([1, 2, 6]);
    
    // Создаем геометрию из вершин и граней
    const geometry = new THREE.BufferGeometry();
    
    const positions = [];
    const normals = [];
    
    // Создаем треугольники для каждой грани
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const v1 = vertices[face[0]];
        const v2 = vertices[face[1]];
        const v3 = vertices[face[2]];
        
        // Добавляем позиции вершин
        positions.push(v1.x, v1.y, v1.z);
        positions.push(v2.x, v2.y, v2.z);
        positions.push(v3.x, v3.y, v3.z);
        
        // Вычисляем нормаль для грани
        const normal = new THREE.Vector3()
            .crossVectors(
                new THREE.Vector3().subVectors(v2, v1),
                new THREE.Vector3().subVectors(v3, v1)
            )
            .normalize();
        
        // Добавляем нормаль для каждой вершины треугольника
        normals.push(normal.x, normal.y, normal.z);
        normals.push(normal.x, normal.y, normal.z);
        normals.push(normal.x, normal.y, normal.z);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    
    return geometry;
}

// Добавление золотых границ на ребра
function addGoldenEdges(diceGroup, geometry, type) {
    const edges = new THREE.EdgesGeometry(geometry);
    const lineMaterial = new THREE.LineBasicMaterial({ 
        color: 0xFFD700, // Золотой цвет
        linewidth: 2
    });
    const line = new THREE.LineSegments(edges, lineMaterial);
    diceGroup.add(line);
}

// Добавление цифр на грани D4
function addNumbersToD4(diceGroup, type) {
    const config = diceConfig[type];
    
    // Для D4 цифры располагаются на вершинах
    for (let i = 0; i < config.vertices.length; i++) {
        const vertex = config.vertices[i];
        const number = config.vertexValues[i];
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        
        // Позиционируем спрайт на вершине с небольшим смещением наружу
        const position = vertex.clone().multiplyScalar(config.size * 1.2);
        sprite.position.copy(position);
        
        // Масштабируем спрайт
        sprite.scale.set(1.5, 1.5, 1);
        
        diceGroup.add(sprite);
    }
}

// Добавление цифр на грани D6
function addNumbersToD6(diceGroup, type) {
    const config = diceConfig[type];
    
    for (let i = 0; i < config.faces; i++) {
        const number = config.faceValues[i];
        const center = config.faceCenters[i].clone().multiplyScalar(config.size * 0.6);
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(center);
        sprite.scale.set(1.2, 1.2, 1);
        
        diceGroup.add(sprite);
    }
}

// Добавление цифр на грани D8
function addNumbersToD8(diceGroup, type) {
    const config = diceConfig[type];
    
    for (let i = 0; i < config.faces; i++) {
        const number = config.faceValues[i];
        const center = config.faceCenters[i].clone().multiplyScalar(config.size * 0.8);
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(center);
        sprite.scale.set(1.2, 1.2, 1);
        
        diceGroup.add(sprite);
    }
}

// Добавление цифр на грани D10
function addNumbersToD10(diceGroup, type) {
    const config = diceConfig[type];
    
    for (let i = 0; i < config.faces; i++) {
        const number = config.faceValues[i];
        const center = config.faceCenters[i].clone().multiplyScalar(config.size * 0.8);
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(center);
        sprite.scale.set(1.2, 1.2, 1);
        
        diceGroup.add(sprite);
    }
}

// Добавление цифр на грани D12
function addNumbersToD12(diceGroup, type) {
    const config = diceConfig[type];
    
    for (let i = 0; i < config.faces; i++) {
        const number = config.faceValues[i];
        const center = config.faceCenters[i].clone().multiplyScalar(config.size * 0.9);
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(center);
        sprite.scale.set(1.2, 1.2, 1);
        
        diceGroup.add(sprite);
    }
}

// Добавление цифр на грани D20
function addNumbersToD20(diceGroup, type) {
    const config = diceConfig[type];
    
    for (let i = 0; i < config.faces; i++) {
        const number = config.faceValues[i];
        const center = config.faceCenters[i].clone().multiplyScalar(config.size * 0.9);
        
        // Создаем спрайт с цифрой
        const spriteMaterial = new THREE.SpriteMaterial({
            map: createNumberTexture(number, 64),
            transparent: true,
            depthTest: false
        });
        
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(center);
        sprite.scale.set(1.2, 1.2, 1);
        
        diceGroup.add(sprite);
    }
}

// Инициализация сцены
function init() {
    // Инициализация DOM элементов
    selectedDiceContainer = document.getElementById('selected-dice');
    rollButton = document.getElementById('roll-button');
    
    // Создание сцены
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1b2a);
    
    // Создание камеры
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);
    
    // Создание рендерера
    const sceneContainer = document.getElementById('scene');
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sceneContainer.appendChild(renderer.domElement);
    
    // Создание физического мира
    world = new CANNON.World();
    world.gravity.set(0, -30, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;
    
    // Добавление освещения
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Создание пола
    const floorGeometry = new THREE.PlaneGeometry(50, 50);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1b3a4b,
        roughness: 0.8,
        metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // Создание физического пола
    const floorShape = new CANNON.Plane();
    const floorBody = new CANNON.Body({
        mass: 0,
        shape: floorShape,
        material: new CANNON.Material({ friction: 0.3, restitution: 0.3 })
    });
    floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(floorBody);
    
    // Обработка изменения размера окна
    window.addEventListener('resize', onWindowResize);
    
    // Добавление элементов управления
    setupControls();
    
    // Запуск анимации
    animate();
}

// Обработка изменения размера окна
function onWindowResize() {
    const sceneContainer = document.getElementById('scene');
    camera.aspect = sceneContainer.clientWidth / sceneContainer.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
}

// Настройка элементов управления
function setupControls() {
    const diceOptions = document.querySelectorAll('.dice-option');
    const addDiceButton = document.getElementById('add-dice');
    const clearDiceButton = document.getElementById('clear-dice');
    
    let selectedType = 'd8';
    
    // Выбор типа кубика
    diceOptions.forEach(option => {
        option.addEventListener('click', () => {
            diceOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            selectedType = option.dataset.type;
        });
    });
    
    // Добавление кубика
    addDiceButton.addEventListener('click', () => {
        selectedDice.push(selectedType);
        updateSelectedDiceList();
        updateRollButton();
    });
    
    // Очистка всех кубиков
    clearDiceButton.addEventListener('click', () => {
        selectedDice = [];
        clearAllDice();
        updateSelectedDiceList();
        updateRollButton();
    });
    
    // Бросок кубиков
    rollButton.addEventListener('click', () => {
        if (!isRolling && selectedDice.length > 0) {
            rollDice();
        }
    });
    
    // Обновление состояния кнопки броска
    function updateRollButton() {
        rollButton.disabled = selectedDice.length === 0 || isRolling;
    }
}

// Обновление списка выбранных кубиков
function updateSelectedDiceList() {
    if (!selectedDiceContainer) return;
    
    selectedDiceContainer.innerHTML = '';
    
    const diceCount = {};
    selectedDice.forEach(type => {
        diceCount[type] = (diceCount[type] || 0) + 1;
    });
    
    Object.keys(diceCount).forEach(type => {
        const count = diceCount[type];
        const item = document.createElement('div');
        item.className = 'selected-item';
        item.innerHTML = `
            <span>${type.toUpperCase()} × ${count}</span>
            <span class="remove-dice" data-type="${type}">✕</span>
        `;
        selectedDiceContainer.appendChild(item);
    });
    
    // Добавляем обработчики для удаления кубиков
    document.querySelectorAll('.remove-dice').forEach(button => {
        button.addEventListener('click', (e) => {
            const typeToRemove = e.target.dataset.type;
            const index = selectedDice.indexOf(typeToRemove);
            if (index > -1) {
                selectedDice.splice(index, 1);
                updateSelectedDiceList();
                updateRollButton();
            }
        });
    });
}

// Обновление состояния кнопки броска
function updateRollButton() {
    if (!rollButton) return;
    rollButton.disabled = selectedDice.length === 0 || isRolling;
}

// Очистка всех кубиков со сцены
function clearAllDice() {
    // Удаляем все кубики из физического мира
    diceBodies.forEach(body => {
        world.removeBody(body);
    });
    
    // Удаляем все кубики из сцены
    diceMeshes.forEach(mesh => {
        scene.remove(mesh);
    });
    
    // Очищаем массивы
    diceMeshes = [];
    diceBodies = [];
    
    // Очищаем результаты
    document.getElementById('result-values').textContent = '';
    document.getElementById('total-value').textContent = '0';
}

// Бросок кубиков
function rollDice() {
    isRolling = true;
    updateRollButton();
    
    // Очищаем предыдущие кубики
    clearAllDice();
    
    // Создаем новые кубики
    selectedDice.forEach((type, index) => {
        const x = (index - selectedDice.length / 2) * 3;
        const { diceGroup, diceBody } = createDice(type, x, 10, 0);
        
        scene.add(diceGroup);
        world.addBody(diceBody);
        
        diceMeshes.push(diceGroup);
        diceBodies.push(diceBody);
    });
    
    // Обновляем статус
    document.getElementById('debug').textContent = 'Статус: Бросок...';
    
    // Запускаем проверку результатов через 3 секунды
    setTimeout(checkResults, 3000);
}

// Проверка результатов броска
function checkResults() {
    const results = [];
    let total = 0;
    
    diceMeshes.forEach((diceGroup, index) => {
        const diceBody = diceBodies[index];
        const type = selectedDice[index];
        const config = diceConfig[type];
        
        // Получаем текущую ориентацию кубика
        const quaternion = diceBody.quaternion;
        
        // Для D4 проверяем, какая вершина смотрит вверх
        if (type === 'd4') {
            let maxY = -Infinity;
            let result = 1;
            
            for (let i = 0; i < config.vertices.length; i++) {
                const vertex = config.vertices[i].clone();
                vertex.applyQuaternion(new THREE.Quaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w));
                
                if (vertex.y > maxY) {
                    maxY = vertex.y;
                    result = config.vertexValues[i];
                }
            }
            
            results.push(result);
            total += result;
        } else {
            // Для остальных кубиков проверяем, какая грань смотрит вверх
            let maxY = -Infinity;
            let result = 1;
            
            for (let i = 0; i < config.faces; i++) {
                const normal = config.faceNormals[i].clone();
                normal.applyQuaternion(new THREE.Quaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w));
                
                if (normal.y > maxY) {
                    maxY = normal.y;
                    result = config.faceValues[i];
                }
            }
            
            results.push(result);
            total += result;
        }
    });
    
    // Обновляем интерфейс с результатами
    const resultValues = results.map(r => `<span class="dice-result">${r}</span>`).join('');
    document.getElementById('result-values').innerHTML = resultValues;
    document.getElementById('total-value').textContent = total;
    
    isRolling = false;
    updateRollButton();
    document.getElementById('debug').textContent = 'Статус: Готов';
}

// Анимация
function animate() {
    requestAnimationFrame(animate);
    
    // Обновление физического мира
    world.step(1/60);
    
    // Синхронизация Three.js с Cannon.js
    diceMeshes.forEach((diceGroup, index) => {
        const diceBody = diceBodies[index];
        diceGroup.position.copy(diceBody.position);
        diceGroup.quaternion.copy(diceBody.quaternion);
    });
    
    renderer.render(scene, camera);
}

// Запуск приложения
window.addEventListener('DOMContentLoaded', init);