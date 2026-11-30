const router = require("express").Router();
const multer = require("multer");
const service = require("../services/sinapiService");
const ErroHttp = require("../lib/erroHttp");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 4 },
}).single("arquivo");
router.use(require("../middlewares/autenticarToken"));
router.get("/tabelas", async (req, res) =>
  res.json(await service.listar(req.usuario.sub)),
);
router.post(
  "/importar",
  (req, res, next) =>
    upload(req, res, (e) =>
      next(
        e
          ? new ErroHttp(
              400,
              "Envie um CSV de até 10 MB e os quatro campos de referência.",
            )
          : undefined,
      ),
    ),
  async (req, res) =>
    res
      .status(201)
      .json(await service.importar(req.file, req.body, req.usuario.sub)),
);
router.get("/", async (req, res) =>
  res.json(await service.buscar(req.query, req.usuario.sub)),
);
module.exports = router;
