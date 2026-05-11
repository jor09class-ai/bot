const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// --- CONFIGURACIÓN ---
const TOKEN = 'MTUwMjIzMzUwNzM5MTQ3MTY0Ng.G9oJyI.lT1rIL5JT5dL7r6vVoWzBEY7LazACSdsMx05LE';
const ID_CANAL = '1502263926921101432';
const EMAIL_USER = 'jor09class@gmail.com'; // Tu correo para enviar notificaciones
const EMAIL_PASS = 'tu-contraseña-de-aplicacion'; // Contraseña de aplicación de Google

const client = new Client({ 
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] 
});
// Configurar el "cartero" de correos (Gmail ejemplo)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: EMAIL_USER, pass: EMAIL_PASS }
});

// 1. Recibir datos de la Web
app.post('/nuevo-pedido', async (req, res) => {
    const { nombre, email, telefono, asunto, mensaje } = req.body;

    const canal = await client.channels.fetch(ID_CANAL);
    const embed = new EmbedBuilder()
        .setTitle('🛠️ NUEVA SOLICITUD DE PRESUPUESTO')
        .setColor('#0099ff')
        .addFields(
            { name: 'Nombre', value: nombre, inline: true },
            { name: 'Email', value: email, inline: true },
            { name: 'Asunto', value: asunto },
            { name: 'Mensaje', value: mensaje }
        );

    const fila = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`listo_${email}_${nombre}`)
            .setLabel('Marcar como Listo y Avisar')
            .setStyle(ButtonStyle.Success)
            .setEmoji('✅')
    );

    await canal.send({ embeds: [embed], components: [fila] });
    res.sendStatus(200);
});

// 2. Escuchar el Botón de Discord
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    if (interaction.customId.startsWith('listo_')) {
        const [_, email, nombre] = interaction.customId.split('_');

        // Enviar Correo al Cliente
        const mailOptions = {
            from: EMAIL_USER,
            to: email,
            subject: '¡Tu pedido en FIX & GO está listo!',
            text: `Hola ${nombre}, tu equipo ya está reparado y va de camino a tu domicilio.`
        };

        try {
            await transporter.sendMail(mailOptions);
            await interaction.update({ content: `✅ Notificación enviada a ${email}`, components: [] });
        } catch (error) {
            await interaction.reply({ content: 'Error enviando el correo.', ephemeral: true });
        }
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});

client.login(TOKEN);