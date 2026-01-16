const User = require("../models/users.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

function generertoken(user) {
    return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });
}

const register = async (req, res) => {

    const { nom, email, password } = req.body;
    try {
        if (!nom || !email || !password) {
            return res.status(400).json({ message: "Remplir tous les champs" });
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }
        const hash = await bcrypt.hash(password, 10);
        const newuser = new User({
            nom,
            email,
            password: hash,
        });

        const savedUser = await newuser.save();

        return res.status(200).json({
            token: generertoken(savedUser),
            id: savedUser._id,
            nom: savedUser.nom,
            email: savedUser.email,
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: "Erreur serveur" });
    }

}
const login = async (req, res) => {
    const {email, password } = req.body;

    try{
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({message : "utilisateur non reconnu "})
        }

        const isPassword = await bcrypt.compare(password, user.password)
        if(!isPassword){
            return res.status(400).json({message : "password un correct "})
        }

        return res.status(200).json({
            token: generertoken(user),
            id: user._id,
            nom: user.nom,
            email: user.email,
        })

    }catch(error){
        console.error(error.message);
        return res.status(500).json({message : "Erreur server "});
    }
}
const getProfile = async (req ,res) => {
    try{
        const user = await User.findById(req.user._id).select('-password'); 
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.status(200).json(user);
    }catch(error){
        console.error(error.message)
        return res.status(500).json({message : "Erreur server "})
    }
}

module.exports = {
    register,login,getProfile
};