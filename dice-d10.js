// Конфигурация кубика D10 (пент. дипирамида — 10 треугольных граней)
const diceConfigD10 = {
    d10: {
        size: 2.2,
        faces: 10,
        faceValues: [0,1,2,3,4,5,6,7,8,9],
        faceNormals: [],
        faceCenters: []
    }
};

// Создание D10 (пентагональная дипирамида — 10 треугольных граней)
function createDiceD10(type, x = 0, y = 10, z = 0) {
    const config = diceConfigD10[type];
    
    const r = 1.0;
    const h = 0.8;
    const segments = 5;

    const baseVerts = [];
    baseVerts.push(new THREE.Vector3(0, h, 0));
    baseVerts.push(new THREE.Vector3(0, -h, 0));
    for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        baseVerts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }

    const finalScale = config.size * 1.4;

    let rawFaces = [];
    for (let i = 0; i < segments; i++) {
        rawFaces.push([0, 2 + i, 2 + ((i + 1) % segments)]);
        rawFaces.push([1, 2 + ((i + 1) % segments), 2 + i]);
    }

    const scaledVerts = baseVerts.map(v => v.clone().multiplyScalar(finalScale));

    const faces = [];
    for (let f = 0; f < rawFaces.length; f++) {
        let [ia, ib, ic] = rawFaces[f];
        const a = scaledVerts[ia], b = scaledVerts[ib], c = scaledVerts[ic];
        const center = new THREE.Vector3().addVectors(a, b).add(c).divideScalar(3);
        const cb = new THREE.Vector3().subVectors(b, a);
        const ab = new THREE.Vector3().subVectors(c, a);
        let normal = new THREE.Vector3().crossVectors(cb, ab).normalize();
        if (normal.dot(center) < 0) [ib, ic] = [ic, ib];
        faces.push([ia, ib, ic]);
    }

    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(scaledVerts.length * 3);
    for (let i = 0; i < scaledVerts.length; i++) {
        pos[i * 3] = scaledVerts[i].x;
        pos[i * 3 + 1] = scaledVerts[i].y;
        pos[i * 3 + 2] = scaledVerts[i].z;
    }
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const idx = [];
    faces.forEach(f => idx.push(...f));
    geom.setIndex(idx);
    geom.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        color: 0x000000,
        roughness: 0.35,
        metalness: 0.2
    });

    const diceMesh = new THREE.Mesh(geom, material);
    diceMesh.castShadow = true;
    diceMesh.receiveShadow = true;

    const diceGroup = new THREE.Group();
    diceGroup.add(diceMesh);

    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geom),
        new THREE.LineBasicMaterial({ color: 0xffffff })
    );
    diceGroup.add(edges);

    config.faceCenters = [];
    config.faceNormals = [];
    for (let i = 0; i < faces.length; i++) {
        const [ia, ib, ic] = faces[i];
        const a = scaledVerts[ia], b = scaledVerts[ib], c = scaledVerts[ic];
        const center = new THREE.Vector3().addVectors(a, b).add(c).divideScalar(3);
        const normal = new THREE.Vector3().crossVectors(
            new THREE.Vector3().subVectors(b, a),
            new THREE.Vector3().subVectors(c, a)
        ).normalize();
        config.faceCenters.push(center);
        config.faceNormals.push(normal);
    }

    for (let i = 0; i < config.faces; i++) {
        const value = config.faceValues[i];
        const tex = createNumberTexture(value, 512);

        const numberMat = new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: 1.0,
            side: THREE.FrontSide,
            depthWrite: true,
            polygonOffset: true,
            polygonOffsetFactor: -1.5,
            polygonOffsetUnits: -4
        });

        const numberSize = config.size * 0.9;
        const planeGeom = new THREE.PlaneGeometry(numberSize, numberSize);
        const plane = new THREE.Mesh(planeGeom, numberMat);
        const center = config.faceCenters[i].clone();
        const normal = config.faceNormals[i].clone();

        const offset = normal.clone().multiplyScalar(finalScale * 0.05);
        plane.position.copy(center.clone().add(offset));
        plane.lookAt(plane.position.clone().add(normal));
        plane.renderOrder = 2;

        diceGroup.add(plane);
    }

    diceGroup.position.set(x, y, z);

    const cannonVerts = scaledVerts.map(v => new CANNON.Vec3(v.x, v.y, v.z));
    const cannonFaces = faces.map(f => [f[0], f[1], f[2]]);
    let diceShape;
    try {
        diceShape = new CANNON.ConvexPolyhedron(cannonVerts, cannonFaces);
    } catch (e) {
        console.error('ConvexPolyhedron error:', e);
        diceShape = new CANNON.Box(new CANNON.Vec3(finalScale, finalScale, finalScale));
    }

    const diceBody = new CANNON.Body({
        mass: 1,
        shape: diceShape,
        position: new CANNON.Vec3(x, y, z),
        angularDamping: 0.3,
        linearDamping: 0.2
    });

    world.addBody(diceBody);

    return { mesh: diceGroup, body: diceBody, type: type };
}

// Определение значения кубика D10
function getDiceValueD10(dice) {
    const config = diceConfigD10[dice.type];
    let maxDot = -Infinity;
    let value = 0;
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < config.faces; i++) {
        const localN = config.faceNormals[i].clone().normalize();
        const worldN = localN.clone().applyQuaternion(dice.mesh.quaternion);
        const dot = worldN.dot(up);
        if (dot > maxDot) {
            maxDot = dot;
            value = config.faceValues[i];
        }
    }

    return value;
}