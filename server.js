require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
//init
app.use(cors());
app.use(express.json());

mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    family: 4
})
.then(() => console.log('Conectado a MongoDB'))
.catch(err => console.log('Error MongoDB:', err));

// Modelo Frase
const FraseSchema = new mongoose.Schema({
    frase: { type: String, required: true },
    autor: { type: String, required: true }
});

const Frase = mongoose.model('Frase', FraseSchema);

// Obtener todas las frases
app.get('/api/frases', async (req, res) => {
    try {
        const frases = await Frase.find();
        res.json(frases);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener una frase por ID
app.get('/api/frases/:id', async (req, res) => {
    try {
        const frase = await Frase.findById(req.params.id);
        if (!frase) return res.status(404).json({ error: 'No encontrada' });
        res.json(frase);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Crear una nueva frase
app.post('/api/frases', async (req, res) => {
    try {
        const { frase, autor } = req.body;
        const nuevaFrase = new Frase({ frase, autor });
        await nuevaFrase.save();
        res.status(201).json(nuevaFrase);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Actualizar una frase
app.put('/api/frases/:id', async (req, res) => {
    try {
        const { frase, autor } = req.body;
        const fraseActualizada = await Frase.findByIdAndUpdate(
            req.params.id, 
            { frase, autor }, 
            { new: true }
        );
        if (!fraseActualizada) return res.status(404).json({ error: 'No encontrada' });
        res.json(fraseActualizada);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Eliminar una frase
app.delete('/api/frases/:id', async (req, res) => {
    try {
        const frase = await Frase.findByIdAndDelete(req.params.id);
        if (!frase) return res.status(404).json({ error: 'No encontrada' });
        res.json({ success: true, message: 'Frase eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Buscar frases por autor
app.get('/api/frases/buscar/autor', async (req, res) => {
    try {
        const q = req.query.q || '';
        const frases = await Frase.find({
            autor: { $regex: q, $options: 'i' }
        });
        res.json(frases);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener una frase aleatoria
app.get('/api/frases/random', async (req, res) => {
    try {
        const count = await Frase.countDocuments();
        const random = Math.floor(Math.random() * count);
        const frase = await Frase.findOne().skip(random);
        if (!frase) return res.status(404).json({ error: 'No hay frases disponibles' });
        res.json(frase);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/', (req, res) => {
    res.json({ 
        nombre: 'API de Frases', 
        version: '1.0.0', 
        endpoints: { 
            frases: '/api/frases',
            buscarPorAutor: '/api/frases/buscar/autor?q=',
            fraseAleatoria: '/api/frases/random'
        } 
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('API INICIADA');
    console.log('Puerto: ' + PORT);
    console.log('API: http://localhost:' + PORT + '/api');
    console.log('');
});
