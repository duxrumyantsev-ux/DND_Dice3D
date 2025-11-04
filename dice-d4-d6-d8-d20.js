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

// Функция для вычисления правильных центров и нормалей для додекаэдра (D12)
function calculateDodecahedronFaces() {
    // Золотое сечение
    const phi = (1 + Math.sqrt(5)) / 2;
    
    // Вершины додекаэдра
    const vertices = [
        // (±1, ±1, ±1)
        new THREE.Vector3(1, 1, 1), new THREE.Vector3(1, 1, -1),
        new THREE.Vector3(1, -1, 1), new THREE.Vector3(1, -1, -1),
        new THREE.Vector3(-1, 1, 1), new THREE.Vector3(-1, 1, -1),
        new THREE.Vector3(-1, -1, 1), new THREE.Vector3(-1, -1, -1),
        
        // (0, ±1/φ, ±φ)
        new THREE.Vector3(0, 1/phi, phi), new THREE.Vector3(0, 1/phi, -phi),
        new THREE.Vector3(0, -1/phi, phi), new THREE.Vector3(0, -1/phi, -phi),
        
        // (±1/φ, ±φ, 0)
        new THREE.Vector3(1/phi, phi, 0), new THREE.Vector3(1/phi, -phi, 0),
        new THREE.Vector3(-1/phi, phi, 0), new THREE.Vector3(-1/phi, -phi, 0),
        
        // (±φ, 0, ±1/φ)
        new THREE.Vector3(phi, 0, 1/phi), new THREE.Vector3(phi, 0, -1/phi),
        new THREE.Vector3(-phi, 0, 1/phi), new THREE.Vector3(-phi, 0, -1/phi)
    ];
    
    // Нормализуем вершины к единичной сфере
    vertices.forEach(v => v.normalize());
    
    // Грани додекаэдра (12 пятиугольников) - исправленные индексы
    const faces = [
        [0, 16, 2, 10, 8],     // грань 0
        [0, 8, 4, 14, 12],     // грань 1
        [0, 12, 1, 17, 16],    // грань 2
        [1, 9, 11, 3, 17],     // грань 3
        [1, 12, 4, 15, 9],     // грань 4
        [2, 16, 17, 3, 18],    // грань 5
        [2, 18, 6, 11, 10],    // грань 6
        [3, 11, 6, 19, 7],     // грань 7
        [4, 8, 10, 6, 19],     // грань 8
        [4, 19, 7, 15, 14],    // грань 9
        [5, 9, 15, 7, 13],     // грань 10
        [5, 13, 18, 2, 16]     // грань 11
    ];
    
    // Вычисляем центры и нормали для каждой грани
    const faceCenters = [];
    const faceNormals = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const faceVertices = face.map(idx => vertices[idx]);
        
        // Центр грани - среднее арифметическое вершин
        const center = new THREE.Vector3();
        faceVertices.forEach(v => center.add(v));
        center.multiplyScalar(1 / faceVertices.length);
        
        // Нормаль грани - нормализованное векторное произведение первых трех вершин
        const v1 = faceVertices[0];
        const v2 = faceVertices[1];
        const v3 = faceVertices[2];
        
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

// Вычисляем правильные грани для многогранников
const icosahedronFaces = calculateIcosahedronFaces();
const tetrahedronFaces = calculateTetrahedronFaces();
const pentagonalBipyramidFaces = calculatePentagonalBipyramidFaces();
const dodecahedronFaces = calculateDodecahedronFaces();

// Конфигурация кубиков D4, D6, D8, D20
const diceConfigStandard = {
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
function createDiceStandard(type, x = 0, y = 10, z = 0) {
    const config = diceConfigStandard[type];
    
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
    } else {
        // Для D20 создаем правильный икосаэдр с 12 вершинами и 20 гранями
        const t = (1 + Math.sqrt(5)) / 2; // Золотое сечение
        const size = config.size * 0.8; // Немного уменьшаем размер для лучшей физики
        
        // 12 вершин икосаэдра
        const vertices = [
            new CANNON.Vec3(-1, t, 0),
            new CANNON.Vec3(1, t, 0),
            new CANNON.Vec3(-1, -t, 0),
            new CANNON.Vec3(1, -t, 0),
            new CANNON.Vec3(0, -1, t),
            new CANNON.Vec3(0, 1, t),
            new CANNON.Vec3(0, -1, -t),
            new CANNON.Vec3(0, 1, -t),
            new CANNON.Vec3(t, 0, -1),
            new CANNON.Vec3(t, 0, 1),
            new CANNON.Vec3(-t, 0, -1),
            new CANNON.Vec3(-t, 0, 1)
        ];
        
        // Нормализуем и масштабируем вершины
        const normalizeFactor = 1 / Math.sqrt(1 + t * t);
        vertices.forEach(vertex => {
            vertex.x = vertex.x * normalizeFactor * size;
            vertex.y = vertex.y * normalizeFactor * size;
            vertex.z = vertex.z * normalizeFactor * size;
        });
        
        // 20 граней икосаэдра (треугольники)
        const faces = [
            [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
            [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
            [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
            [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
        ];
        
        diceShape = new CANNON.ConvexPolyhedron(vertices, faces);
    }
    
    const diceBody = new CANNON.Body({
        mass: 1,
        shape: diceShape,
        position: new CANNON.Vec3(x, y, z)
    });
    
    diceBody.linearDamping = 0.3;
    diceBody.angularDamping = 0.3;
    world.addBody(diceBody);
    
    document.getElementById('debug').textContent = `Создан ${type}`;
    
    return { mesh: diceGroup, body: diceBody, type: type };
}

// Создание геометрии пятиугольной бипирамиды для D10
function createPentagonalBipyramidGeometry(size) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    
    // Верхняя и нижняя вершины
    vertices.push(0, size, 0);    // 0 - верхняя вершина
    vertices.push(0, -size, 0);   // 1 - нижняя вершина
    
    // Пятиугольник в средней плоскости
    for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5;
        const x = Math.cos(angle) * size * 0.8;
        const z = Math.sin(angle) * size * 0.8;
        vertices.push(x, 0, z);
    }
    
    // Грани пятиугольной бипирамиды (10 треугольников)
    // Верхняя пирамида
    indices.push(0, 2, 3);
    indices.push(0, 3, 4);
    indices.push(0, 4, 5);
    indices.push(0, 5, 6);
    indices.push(0, 6, 2);
    
    // Нижняя пирамида  
    indices.push(1, 3, 2);
    indices.push(1, 4, 3);
    indices.push(1, 5, 4);
    indices.push(1, 6, 5);
    indices.push(1, 2, 6);
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    
    return geometry;
}

// Добавление золотых границ на ребра кубика
function addGoldenEdges(diceGroup, geometry, type) {
    // Создаем геометрию для ребер
    const edgesGeometry = new THREE.EdgesGeometry(geometry);
    
    // Создаем материал для золотых границ
    const edgesMaterial = new THREE.LineBasicMaterial({ 
        color: 0xFFD700, // Золотой цвет
        linewidth: 2
    });
    
    // Создаем линии для отображения ребер
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    diceGroup.add(edges);
}

// Добавление цифр на грани кубика D4
function addNumbersToD4(diceGroup, type) {
    const config = diceConfigStandard[type];
    
    // Размер цифр для D4
    const numberSize = config.size * 0.3;
    
    // Для D4 размещаем по три цифры на каждой грани, ближе к вершинам
    for (let faceIndex = 0; faceIndex < config.faces; faceIndex++) {
        try {
            const faceCenter = config.faceCenters[faceIndex].clone();
            const faceNormal = config.faceNormals[faceIndex].clone();
            
            // Получаем вершины для этой грани
            // Для тетраэдра каждая грань - треугольник с тремя вершинами
            const faceVertices = [
                config.vertices[getVertexIndexForFace(faceIndex, 0)],
                config.vertices[getVertexIndexForFace(faceIndex, 1)],
                config.vertices[getVertexIndexForFace(faceIndex, 2)]
            ];
            
            // Для каждой вершины в грани создаем цифру
            for (let vertexIndex = 0; vertexIndex < 3; vertexIndex++) {
                const vertex = faceVertices[vertexIndex].clone();
                const value = config.vertexValues[getVertexIndexForFace(faceIndex, vertexIndex)];
                
                // Создаем плоскость с цифрой
                const texture = createNumberTexture(value, 64);
                const material = new THREE.MeshBasicMaterial({
                    map: texture,
                    transparent: true,
                    side: THREE.DoubleSide
                });
                
                const geometry = new THREE.PlaneGeometry(numberSize, numberSize);
                const numberPlane = new THREE.Mesh(geometry, material);
                
                // Убираем тени для цифр
                numberPlane.castShadow = false;
                numberPlane.receiveShadow = false;
                
                // Позиционируем цифру ближе к вершине, а не к центру грани
                // Смещаем от центра грани к вершине на 70% расстояния
                const position = new THREE.Vector3()
                    .copy(faceCenter)
                    .lerp(vertex, 0.7)
                    .multiplyScalar(config.size);
                
                numberPlane.position.copy(position);
                
                // Ориентируем цифру по нормали грани
                numberPlane.lookAt(
                    numberPlane.position.x + faceNormal.x,
                    numberPlane.position.y + faceNormal.y, 
                    numberPlane.position.z + faceNormal.z
                );
                
                diceGroup.add(numberPlane);
            }
            
        } catch (error) {
            console.error(`Ошибка при создании цифры для грани ${faceIndex} для ${type}:`, error);
            document.getElementById('debug').textContent = `Ошибка: ${error.message}`;
        }
    }
}

// Добавление цифр на грани кубика D6
function addNumbersToD6(diceGroup, type) {
    const config = diceConfigStandard[type];
    
    // Размер цифр для D6
    const numberSize = config.size * 0.6;
    
    for (let i = 0; i < config.faces; i++) {
        try {
            const value = config.faceValues[i];
            const normal = config.faceNormals[i].clone();
            const center = config.faceCenters[i].clone();
            
            // Создаем плоскость с цифрой
            const texture = createNumberTexture(value);
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide
            });
            
            const geometry = new THREE.PlaneGeometry(numberSize, numberSize);
            const numberPlane = new THREE.Mesh(geometry, material);
            
            // Убираем тени для цифр
            numberPlane.castShadow = false;
            numberPlane.receiveShadow = false;
            
            // Позиционируем цифру точно в центре грани
            // Для куба умножаем на размер/2 + небольшой отступ
            const offset = 0.001;
            numberPlane.position.copy(center.multiplyScalar(config.size / 2 * (1 + offset)));
            
            // Ориентируем цифру по нормали грани
            numberPlane.lookAt(
                numberPlane.position.x + normal.x,
                numberPlane.position.y + normal.y, 
                numberPlane.position.z + normal.z
            );
            
            diceGroup.add(numberPlane);
            
        } catch (error) {
            console.error(`Ошибка при создании цифры ${i} для ${type}:`, error);
            document.getElementById('debug').textContent = `Ошибка: ${error.message}`;
        }
    }
}

// Добавление цифр на грани кубика D8
function addNumbersToD8(diceGroup, type) {
    const config = diceConfigStandard[type];
    
    // Размер цифр для D8
    const numberSize = config.size * 0.5;
    
    for (let i = 0; i < config.faces; i++) {
        try {
            const value = config.faceValues[i];
            const normal = config.faceNormals[i].clone();
            const center = config.faceCenters[i].clone();
            
            // Создаем плоскость с цифрой
            const texture = createNumberTexture(value);
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide
            });
            
            const geometry = new THREE.PlaneGeometry(numberSize, numberSize);
            const numberPlane = new THREE.Mesh(geometry, material);
            
            // Убираем тени для цифр
            numberPlane.castShadow = false;
            numberPlane.receiveShadow = false;
            
            // Позиционируем цифру точно в центре грани
            const offset = 0.001;
            numberPlane.position.copy(center.multiplyScalar(config.size * (1 + offset)));
            
            // Ориентируем цифру по нормали грани
            numberPlane.lookAt(
                numberPlane.position.x + normal.x,
                numberPlane.position.y + normal.y, 
                numberPlane.position.z + normal.z
            );
            
            diceGroup.add(numberPlane);
            
        } catch (error) {
            console.error(`Ошибка при создании цифры ${i} для ${type}:`, error);
            document.getElementById('debug').textContent = `Ошибка: ${error.message}`;
        }
    }
}

// Добавление цифр на грани кубика D20
function addNumbersToD20(diceGroup, type) {
    const config = diceConfigStandard[type];
    
    // Размер цифр для D20 - уменьшаем для лучшего размещения
    const numberSize = config.size * 0.5;
    
    for (let i = 0; i < config.faces; i++) {
        try {
            const value = config.faceValues[i];
            const normal = config.faceNormals[i].clone();
            const center = config.faceCenters[i].clone();
            
            // Создаем плоскость с цифрой
            const texture = createNumberTexture(value, 256);
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            
            const geometry = new THREE.PlaneGeometry(numberSize, numberSize);
            const numberPlane = new THREE.Mesh(geometry, material);
            
            // Убираем тени для цифр
            numberPlane.castShadow = false;
            numberPlane.receiveShadow = false;
            
            // Ключевое исправление: позиционируем цифру точно на поверхности грани
            // Используем тот же радиус, что и у геометрии кубика
            const faceRadius = config.size;
            numberPlane.position.copy(center.multiplyScalar(faceRadius));
            
            // Ориентируем цифру по нормали грани
            numberPlane.lookAt(
                numberPlane.position.x + normal.x,
                numberPlane.position.y + normal.y, 
                numberPlane.position.z + normal.z
            );
            
            // Добавляем цифру в группу кубика
            diceGroup.add(numberPlane);
            
        } catch (error) {
            console.error(`Ошибка при создании цифры ${i} для ${type}:`, error);
            document.getElementById('debug').textContent = `Ошибка: ${error.message}`;
        }
    }
    
    document.getElementById('debug').textContent += ` | Добавлено ${config.faces} цифр для ${type}`;
}

// Вспомогательная функция для получения индекса вершины по индексу грани и порядковому номеру вершины в грани
function getVertexIndexForFace(faceIndex, vertexInFaceIndex) {
    // Для тетраэдра грани определены следующим образом:
    const faces = [
        [0, 1, 2], // грань 0
        [0, 2, 3], // грань 1
        [0, 3, 1], // грань 2
        [1, 3, 2]  // грань 3
    ];
    
    return faces[faceIndex][vertexInFaceIndex];
}

// Определение значения кубика по верхней грани
function getDiceValueStandard(dice) {
    const config = diceConfigStandard[dice.type];
    
    // Для D4 определяем результат по самой высокой вершине
    if (dice.type === 'd4') {
        let maxY = -Infinity;
        let topVertexIndex = -1;
        
        // Получаем мировые координаты всех вершин
        for (let i = 0; i < config.vertices.length; i++) {
            const vertex = config.vertices[i].clone();
            
            // Преобразуем локальную вершину в мировые координаты
            dice.mesh.localToWorld(vertex);
            
            // Находим вершину с максимальной Y-координатой
            if (vertex.y > maxY) {
                maxY = vertex.y;
                topVertexIndex = i;
            }
        }
        
        // Возвращаем значение, соответствующее этой вершине
        return config.vertexValues[topVertexIndex];
    } else {
        // Для D6, D8 и D20 используем метод с нормалями граней
        const worldPosition = new THREE.Vector3();
        dice.mesh.getWorldPosition(worldPosition);
        
        let maxDot = -1;
        let value = 0;
        
        for (let i = 0; i < config.faces; i++) {
            const normal = config.faceNormals[i].clone();
            dice.mesh.localToWorld(normal);
            normal.normalize();
            
            const dot = normal.dot(new THREE.Vector3(0, 1, 0));
            
            if (dot > maxDot) {
                maxDot = dot;
                value = config.faceValues[i];
            }
        }
        
        return value;
    }
}