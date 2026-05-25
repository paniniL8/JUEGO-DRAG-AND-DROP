const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Configura tu conexión a MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Maicgio323-2',  // <-- Cambia esto por tu contraseña de MySQL
    database: 'juegodragdrop'
});

db.connect(err => {
    if (err) {
        console.error('Error al conectar a MySQL:', err.message);
        process.exit(1);
    }
    console.log('Conectado a MySQL');
});

// Crear usuario (alias) sin duplicar: verifica primero si existe
// --- Usuarios ---
app.post('/usuario', (req, res) => {
    const { alias } = req.body;
    if (!alias) return res.status(400).json({ error: 'Alias requerido' });

    db.query('SELECT id FROM usuarios WHERE alias = ?', [alias], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            // Ya existe
            return res.json({ usuario_id: results[0].id, nuevo: false });
        }
        // Crear nuevo
        db.query('INSERT INTO usuarios(alias) VALUES(?)', [alias], (err, insertResult) => {
            if (err) return res.status(500).json({ error: err.message });
            return res.json({ usuario_id: insertResult.insertId, nuevo: true });
        });
    });
});

// Guardar puntaje
// --- Puntajes ---
app.post('/puntaje', (req, res) => {
    const { usuario_id, puntos, mejor_tiempo } = req.body;
    if (!usuario_id || puntos === undefined || mejor_tiempo === undefined)
        return res.status(400).json({ error: 'Datos incompletos' });
    db.query(
        'INSERT INTO puntajes(usuario_id, puntos, mejor_tiempo) VALUES(?,?,?)',
        [usuario_id, puntos, mejor_tiempo],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

// Guardar elementos
// --- Elementos (personajes que le tocaron al usuario en la ronda) ---
// Recibe: { usuario_id:Number, elementos:[String,String,...] }
app.post('/elementos', (req, res) => {
    const { usuario_id, elementos } = req.body; // elementos es array
    if (!usuario_id || !Array.isArray(elementos))
        return res.status(400).json({ error: 'Datos incompletos' });
    if (elementos.length === 0) return res.json({ success: true });
    const values = elementos.map(el => [usuario_id, el]);
    db.query('INSERT INTO elementos(usuario_id, elemento) VALUES ?', [values], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Obtener elementos de un usuario por alias (todas las filas históricas)
app.get('/elementos/:alias', (req,res)=>{
    const { alias } = req.params;
    db.query('SELECT id FROM usuarios WHERE alias = ?',[alias], (err,rows)=>{
        if(err) return res.status(500).json({error:err.message});
        if(rows.length===0) return res.status(404).json({error:'Usuario no encontrado'});
        const usuario_id = rows[0].id;
        db.query('SELECT elemento FROM elementos WHERE usuario_id = ? ORDER BY id DESC',[usuario_id], (err2,rows2)=>{
            if(err2) return res.status(500).json({error:err2.message});
            res.json({ alias, elementos: rows2.map(r=>r.elemento) });
        });
    });
});

// Reemplazar elementos de la ronda (exactamente los 6 finales). Borra anteriores del usuario y guarda los nuevos.
app.post('/elementos/replace', (req,res)=>{
    const { usuario_id, elementos } = req.body;
    if(!usuario_id || !Array.isArray(elementos)) return res.status(400).json({error:'Datos incompletos'});
    // Permitimos 6, pero si llegan menos/mas se ajusta a los primeros 6 únicos
    const vistos=new Set();
    const limpios=[];
    for(const e of elementos){ if(e && !vistos.has(e)){ vistos.add(e); limpios.push(e); if(limpios.length===6) break; } }
    if(limpios.length===0) return res.json({success:true, skipped:true});
    db.query('DELETE FROM elementos WHERE usuario_id = ?', [usuario_id], err=>{
        if(err) return res.status(500).json({error:err.message});
        const values = limpios.map(el=>[usuario_id, el]);
        db.query('INSERT INTO elementos(usuario_id, elemento) VALUES ?', [values], err2=>{
            if(err2) return res.status(500).json({error:err2.message});
            res.json({success:true, count: limpios.length});
        });
    });
});

// Obtener puntajes ordenados (mejor puntaje primero, luego mejor tiempo)
// Obtener ranking: mejor puntaje único por usuario (si empatan puntaje, prioriza menor tiempo logrado en registros de ese mismo puntaje)
app.get('/puntajes', (req, res) => {
    const sql = `
        SELECT u.alias, pm.puntos, mt.mejor_tiempo
        FROM usuarios u
        INNER JOIN (
            SELECT usuario_id, MAX(puntos) AS puntos
            FROM puntajes
            GROUP BY usuario_id
        ) pm ON pm.usuario_id = u.id
        INNER JOIN (
            SELECT p.usuario_id, MIN(p.mejor_tiempo) AS mejor_tiempo
            FROM puntajes p
            INNER JOIN (
                SELECT usuario_id, MAX(puntos) AS max_puntos
                FROM puntajes
                GROUP BY usuario_id
            ) mx ON mx.usuario_id = p.usuario_id AND p.puntos = mx.max_puntos
            GROUP BY p.usuario_id
        ) mt ON mt.usuario_id = u.id
        ORDER BY pm.puntos DESC, mt.mejor_tiempo ASC, u.alias ASC;`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Obtener usuario por alias
app.get('/usuario/:alias', (req, res) => {
    const { alias } = req.params;
    db.query('SELECT id FROM usuarios WHERE alias = ?', [alias], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json({ usuario_id: results[0].id });
    });
});

// Obtener mejor puntaje de un usuario
app.get('/usuario/:alias/mejor-puntaje', (req, res) => {
    const { alias } = req.params;
    console.log('GET /usuario/:alias/mejor-puntaje', alias);
    db.query(
        `SELECT MAX(p.puntos) as mejor_puntos, MIN(p.mejor_tiempo) as mejor_tiempo 
         FROM puntajes p 
         JOIN usuarios u ON p.usuario_id = u.id 
         WHERE u.alias = ?`,
        [alias],
        (err, results) => {
            if (err) {
                console.error('Error consulta mejor puntaje', err);
                return res.status(500).json({ error: err.message });
            }
            if (err) return res.status(500).json({ error: err.message });
            if (results.length === 0 || results[0].mejor_puntos === null) {
                return res.json({ mejor_puntos: 0, mejor_tiempo: 0 });
            }
            res.json(results[0]);
        }
    );
});

// Endpoint de depuración opcional: devuelve todos los puntajes crudos
app.get('/puntajes/raw/all', (req,res)=>{
    db.query('SELECT * FROM puntajes ORDER BY puntos DESC', (err,rows)=>{
        if(err) return res.status(500).json({error:err.message});
        res.json(rows);
    });
});

app.listen(3000, () => console.log('Servidor iniciado en puerto 3000'));