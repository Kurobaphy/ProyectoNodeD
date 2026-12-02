import app from "./app.js";
import "dotenv/config";

const puerto = process.env.PORT || 3000;

app.listen(puerto, () => {
    console.log(`Servidor corriendo en el puerto ${puerto}`);
});
