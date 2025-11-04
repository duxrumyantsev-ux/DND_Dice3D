// Вычисление центров граней для додекаэдра
function calculateDodecahedronFaceCenters() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const invPhi = 1 / phi;
    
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
    
    vertices.forEach(v => v.normalize());
    
    const faces = [
        [0, 8, 10, 2, 16],
        [0, 16, 18, 1, 12],
        [0, 12, 4, 14, 8],
        [3, 19, 7, 6, 11],
        [3, 11, 17, 2, 10],
        [3, 10, 8, 14, 19],
        [5, 13, 1, 18, 15],
        [5, 15, 6, 7, 9],
        [5, 9, 11, 17, 13],
        [12, 1, 13, 17, 16],
        [14, 4, 15, 18, 19],
        [2, 17, 13, 1, 16]
    ];
    
    const faceCenters = [];
    
    for (let i = 0; i < faces.length; i++) {
        const face = faces[i];
        const center = new THREE.Vector3();
        
        face.forEach(vertexIndex => {
            center.add(vertices[vertexIndex]);
        });
        
        center.divideScalar(face.length);
        center.normalize();
        
        faceCenters.push(center);
    }
    
    return faceCenters;
}

// Конфигурация кубика D12
const diceConfigD12 = {
    d12: {
        size: 2.2,
        faces: 12,
        faceValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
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
        faceCenters: calculateDodecahedronFaceCenters()
    }
};

// Создание кубика D12
function createDiceD12(type, x = 0, y = 10, z = 0) {
    const config = diceConfigD12[type];
    
    const diceGroup = new THREE.Group();
    const geometry = new THREE.DodecahedronGeometry(config.size);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x000000,
        roughness: 0.3,
        metalness: 0.1
    });
    
    const diceMesh = new THREE.Mesh(geometry, material);
    diceMesh.castShadow = true;
    diceGroup.add(diceMesh);
    
    const edgesGeometry = new THREE.EdgesGeometry(geometry);
    const edgesMaterial = new THREE.LineBasicMaterial({ 
        color: 0xFFD700,
        linewidth: 2
    });
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    diceGroup.add(edges);
    
    addNumbersToD12(diceGroup, type);
    diceGroup.position.set(x, y, z);
    
    const vertices = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    const invPhi = 1 / phi;
    
    vertices.push(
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
    );
    
    const scale = config.size * 0.5;
    vertices.forEach(vertex => {
        vertex.x = vertex.x * scale;
        vertex.y = vertex.y * scale;
        vertex.z = vertex.z * scale;
    });
    
    const faces = [
        [0, 8, 10, 2, 16],
        [0, 16, 18, 1, 12],
        [0, 12, 4, 14, 8],
        [3, 19, 7, 6, 11],
        [3, 11, 17, 2, 10],
        [3, 10, 8, 14, 19],
        [5, 13, 1, 18, 15],
        [5, 15, 6, 7, 9],
        [5, 9, 11, 17, 13],
        [12, 1, 13, 17, 16],
        [14, 4, 15, 18, 19],
        [2, 17, 13, 1, 16]
    ];
    
    const diceShape = new CANNON.ConvexPolyhedron(vertices, faces);
    const diceBody = new CANNON.Body({
        mass: 1,
        shape: diceShape,
        position: new CANNON.Vec3(x, y, z)
    });
    
    diceBody.linearDamping = 0.3;
    diceBody.angularDamping = 0.3;
    world.addBody(diceBody);
    
    return { mesh: diceGroup, body: diceBody, type: type };
}

// Добавление цифр на грани кубика D12
function addNumbersToD12(diceGroup, type) {
    const config = diceConfigD12[type];
    const numberSize = config.size * 0.4;
    
    for (let i = 0; i < config.faces; i++) {
        try {
            const value = config.faceValues[i];
            const normal = config.faceNormals[i].clone();
            
            const texture = createNumberTexture(value, 256);
            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            
            const geometry = new THREE.PlaneGeometry(numberSize, numberSize);
            const numberPlane = new THREE.Mesh(geometry, material);
            
            numberPlane.castShadow = false;
            numberPlane.receiveShadow = false;
            numberPlane.position.copy(normal.multiplyScalar(config.size * 0.8));
            numberPlane.quaternion.setFromUnitVectors(
                new THREE.Vector3(0, 0, 1),
                normal.clone().normalize()
            );
            
            diceGroup.add(numberPlane);
            
        } catch (error) {
            console.error(`Ошибка при создании цифры ${i} для ${type}:`, error);
        }
    }
}

// Определение значения кубика D12
function getDiceValueD12(dice) {
    const config = diceConfigD12[dice.type];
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