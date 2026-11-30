import { validarAcesso as validate } from "../utils/validacao";
import Field from "../components/Campo";
import { useEffect, useState } from "react";
import { focusInvalid } from "../hooks/useFormUX";
import { login, registrar } from "../services/authService";
import { useHighContrast } from "../hooks/useHighContrast";
import logoAzul from "../assets/logo-principal-azul.png";

export default function Login({ onSuccess, sessionMessage, embedded = false, expectedEmail = "" }) {
  const [mode, setMode] = useState("entrar"); // "entrar" | "criar"
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState(expectedEmail);
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [highContrast, toggleContrast] = useHighContrast();

  const isCreate = mode === "criar";
  const Container = embedded ? "section" : "main";
  useEffect(() => {
    const anterior = document.title;
    document.title = `${embedded ? "Confirmar acesso" : isCreate ? "Criar conta" : "Entrar"} | Sistema de Engenharia`;
    return () => { if (embedded) document.title = anterior; };
  }, [isCreate, embedded]);

  function changeMode(next) {
    if (embedded || loading || next === mode) return;
    setMode(next);
    setSenha("");
    setConfirmar("");
    setShowPassword(false);
    setErrors({});
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setServerError("");

    const found = validate({ mode, nome, email, senha, confirmar });
    setErrors(found);
    if (Object.keys(found).length > 0) { focusInvalid(); return; }

    setLoading(true);
    try {
      const data = isCreate
        ? await registrar(nome.trim(), email.trim(), senha)
        : await login(email.trim(), senha);
      onSuccess?.(data);
    } catch (err) {
      if (err.status === 401) setServerError("E-mail ou senha incorretos.");
      else if (err.status === 409)
        setServerError("Este e-mail já está cadastrado.");
      else setServerError(err.message || "Não foi possível continuar.");
    } finally {
      setLoading(false);
    }
  }

  const describe = (key) => (errors[key] ? `${key}-error` : undefined);

  return (
    <Container className={`login-page${embedded ? " login-embedded" : ""}`}>
      <button
        type="button"
        role="switch"
        aria-checked={highContrast}
        className="contrast-switch"
        onClick={toggleContrast}
      >
        <span>Alto contraste</span>
        <span className="switch-track" aria-hidden="true">
          <span className="switch-knob" />
        </span>
      </button>

      <section className="login-card" aria-labelledby="login-title">
        <div className="logo">
          <img className="logo-img" src={logoAzul} alt="Leandro Barros - Engenheiro Civil" />
        </div>

        {!embedded && <div className="tabs" role="group" aria-label="Acesso">
          <button
            type="button"

            className="tab"
            aria-pressed={!isCreate}
            onClick={() => changeMode("entrar")}
          >
            Entrar
          </button>
          <button
            type="button"

            className="tab"
            aria-pressed={isCreate}
            onClick={() => changeMode("criar")}
          >
            Criar conta
          </button>
        </div>}

        <h1 id="login-title">{embedded ? "Confirmar acesso" : isCreate ? "Criar conta" : "Entrar"}</h1>
        <p className="subtitle">
          {isCreate
            ? "Cadastre-se para usar o sistema de gestão de obras"
            : "Acesse o sistema de gestão de obras"}
        </p>

        {sessionMessage && <p className="ux-offline" role="status">{sessionMessage}</p>}
        <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
          {isCreate && (
            <Field id="nome" label="Nome completo" error={errors.nome}>
              <input
                maxLength={100}
                id="nome"
                type="text"
                placeholder="Seu nome"
                autoComplete="name"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                aria-invalid={Boolean(errors.nome)}
                aria-describedby={describe("nome")}
                disabled={loading}
              />
            </Field>
          )}

          <Field id="email" label="E-mail" error={errors.email}>
            <input
              maxLength={254}
              id="email" required
              readOnly={embedded}
              type="email"
              placeholder="voce@exemplo.com"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={describe("email")}
              disabled={loading}
            />
          </Field>

          <Field id="senha" label="Senha" error={errors.senha}>
            <div className="password-wrap">
              <input
                id="senha" required
                type={showPassword ? "text" : "password"}
                placeholder={isCreate ? "Mínimo de 8 caracteres" : "Sua senha"}
                autoComplete={isCreate ? "new-password" : "current-password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                aria-invalid={Boolean(errors.senha)}
                aria-describedby={describe("senha")}
                disabled={loading}
              />
              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </Field>

          {isCreate && (
            <Field
              id="confirmar" required
              label="Confirmar senha"
              error={errors.confirmar}
            >
              <input
                id="confirmar"
                type={showPassword ? "text" : "password"}
                placeholder="Repita a senha"
                autoComplete="new-password"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                aria-invalid={Boolean(errors.confirmar)}
                aria-describedby={describe("confirmar")}
                disabled={loading}
              />
            </Field>
          )}

          {serverError && (
            <div className="server-error" role="alert">
              {serverError}
            </div>
          )}

          <button type="submit" className="submit" disabled={loading}>
            {loading
              ? isCreate
                ? "Criando conta..."
                : "Entrando..."
              : isCreate
              ? "Criar conta"
              : "Entrar"}
          </button>
        </form>
      </section>
    </Container>
  );
}
