const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { mkdir, readFile } = require("node:fs/promises");
module.exports = async function (front, base) {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: "pt-BR",
      acceptDownloads: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const erros = [];
    page.on("pageerror", (e) => { erros.push(e.message); console.log("Erro no navegador dos módulos:",e.message); });
    page.on("dialog", (d) => d.accept());
    const session = await (
      await context.request.post(base + "/api/auth/login", {
        data: { email: "teste@example.com", senha: "Teste12345" },
      })
    ).json();
    const outro = await (
      await context.request.post(base + "/api/auth/login", {
        data: { email: "outro@example.com", senha: "Teste12345" },
      })
    ).json();
    const headers = { Authorization: "Bearer " + session.token };
    await context.addInitScript((s) => {
      if (!localStorage.getItem("se_token")) {
        localStorage.setItem("se_token", s.token);
        localStorage.setItem("se_user", JSON.stringify(s.usuario));
      }
    }, session);
    const projeto = (
      await (
        await context.request.get(base + "/api/projetos", { headers })
      ).json()
    )[0];
    const tabelas = await (
      await context.request.get(base + "/api/sinapi/tabelas", { headers })
    ).json();
    await mkdir(".cache/capturas-modulos", { recursive: true });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [rota, titulo] of [
        ["/documentos", "Documentos"],
        ["/relatorios", "Relatórios"],
        ["/sinapi", "SINAPI"],
        ["/arts", "ART"],
        ["/sincronizacao", "Sincronização"],
      ]) {
        await page.goto(front + rota);
        await page
          .getByRole("heading", { name: titulo, exact: true })
          .waitFor();
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          `${rota} transborda em ${width}px`,
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(front + "/orcamentos");
    await page
      .getByRole("button", { name: "Novo Orçamento", exact: true })
      .click();
    let modal = page.getByRole("dialog");
    await modal
      .locator("#o-projeto option")
      .nth(1)
      .waitFor({ state: "attached" });
    await modal.locator("#o-projeto").selectOption(projeto.id);
    await modal
      .getByLabel("Nome", { exact: true })
      .fill("Orçamento completo navegador");
    await modal
      .getByLabel("Referência", { exact: true })
      .selectOption(tabelas[0].id);
    await modal
      .getByRole("button", { name: "Adicionar ao orçamento", exact: true })
      .first()
      .waitFor();
    await modal
      .getByRole("button", { name: "Adicionar ao orçamento", exact: true })
      .first()
      .click();
    await modal.getByLabel("Quantidade do item 1", { exact: true }).fill("2");
    await modal.getByLabel("BDI (%)", { exact: true }).fill("20");
    await modal
      .getByRole("button", { name: "Salvar orçamento", exact: true })
      .click();
    await modal.waitFor({ state: "detached" });
    let o = (
      await (
        await context.request.get(base + "/api/orcamentos", { headers })
      ).json()
    ).find((v) => v.nome === "Orçamento completo navegador");
    assert.equal(o.valor, 92.4);
    assert.equal(o.itens.length, 1);
    await page
      .getByRole("row")
      .filter({ hasText: "Orçamento completo navegador" })
      .getByRole("button", { name: "Abrir", exact: true })
      .click();
    modal = page.getByRole("dialog");
    let dl = page.waitForEvent("download");
    await modal
      .getByRole("button", { name: "Baixar PDF", exact: true })
      .click();
    const pdf = await dl;
    await pdf.saveAs(".cache/capturas-modulos/orcamento.pdf");
    assert.equal(
      (await readFile(".cache/capturas-modulos/orcamento.pdf"))
        .subarray(0, 5)
        .toString(),
      "%PDF-",
    );
    await modal.getByRole("button", { name: "Editar", exact: true }).click();
    await modal.getByLabel("BDI (%)", { exact: true }).fill("10");
    await modal
      .getByRole("button", { name: "Salvar orçamento", exact: true })
      .click();
    await modal.waitFor({ state: "detached" });
    o = (
      await (
        await context.request.get(base + "/api/orcamentos", { headers })
      ).json()
    ).find((v) => v.id === o.id);
    assert.equal(o.valor, 84.7);
    await page.goto(front + "/relatorios");
    await page.getByLabel("Formato", { exact: true }).selectOption("csv");
    await page.getByLabel("Projeto", { exact: true }).selectOption(projeto.id);
    await page
      .getByRole("button", { name: "Gerar relatório", exact: true })
      .click();
    await page
      .getByText("Relatório gerado. Ele já aparece na lista abaixo.", {
        exact: true,
      })
      .waitFor();
    dl = page.waitForEvent("download");
    await page
      .getByRole("button", { name: /^Baixar Andamento dos projetos/ })
      .first()
      .click();
    const csv = await dl;
    await csv.saveAs(".cache/capturas-modulos/relatorio.csv");
    assert.ok(
      (
        await readFile(".cache/capturas-modulos/relatorio.csv", "utf8")
      ).includes("Cliente"),
    );
    await page.goto(front + "/documentos");
    await page.getByLabel("Projeto", { exact: true }).selectOption(projeto.id);
    for (let i = 0; i < 2; i++) {
      await page
        .getByLabel("Arquivo", { exact: true })
        .setInputFiles({
          name: "documento-navegador.pdf",
          mimeType: "application/pdf",
          buffer: await readFile(".cache/capturas-modulos/orcamento.pdf"),
        });
      await page
        .getByRole("button", { name: "Enviar documento", exact: true })
        .click();
      await page
        .getByText(`Documento salvo como versão ${i + 1}.`, { exact: true })
        .waitFor();
    }
    await page.getByLabel("Mostrar versões anteriores").check();
    await page
      .getByRole("heading", { name: "documento-navegador.pdf", exact: true })
      .nth(1)
      .waitFor();
    await page.screenshot({
      path: ".cache/capturas-modulos/documentos-mobile.png",
      fullPage: true,
    });
    await page.goto(front + "/arts");
    await page
      .getByRole("button", { name: "Nova ficha de ART", exact: true })
      .click();
    await page.getByLabel("Projeto", { exact: true }).selectOption(projeto.id);
    await page
      .getByLabel("Registro profissional", { exact: true })
      .fill("123456");
    await page
      .getByLabel("Atividade", { exact: true })
      .fill("Execução de residência");
    await page
      .getByLabel("Objeto do contrato", { exact: true })
      .fill("Construção residencial com dois pavimentos");
    await page
      .getByLabel("Valor do contrato (R$)", { exact: true })
      .fill("15000");
    await page.getByLabel("Início", { exact: true }).fill("2026-01-01");
    await page
      .getByRole("button", { name: "Salvar ficha", exact: true })
      .click();
    await page.getByText("Ficha de ART salva.", { exact: true }).waitFor();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(front + "/projetos");
    await page
      .getByRole("button", { name: "Quadro Kanban", exact: true })
      .click();
    const etapa = page.getByLabel("Etapa de " + projeto.titulo, {
      exact: true,
    });
    await etapa.selectOption("concluido");
    await page
      .getByText(projeto.titulo + ": etapa atualizada.", { exact: true })
      .waitFor();
    const atualizado = (
      await (
        await context.request.get(base + "/api/projetos", { headers })
      ).json()
    )[0];
    assert.equal(atualizado.status, "concluido");
    await page
      .getByLabel("Etapa de " + projeto.titulo, { exact: true })
      .waitFor();
    await page.screenshot({
      path: ".cache/capturas-modulos/kanban-desktop.png",
      fullPage: true,
    });
    await page
      .getByRole("switch", { name: "Modo escuro", exact: true })
      .click();
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.theme),
      "dark",
    );
    await page.screenshot({
      path: ".cache/capturas-modulos/escuro-desktop.png",
      fullPage: true,
    });
    await page
      .getByRole("switch", { name: "Alto contraste", exact: true })
      .click();
    assert.equal(
      await page.evaluate(() => document.documentElement.dataset.contrast),
      "high",
    );
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement)
          .getPropertyValue("--bg")
          .trim(),
      ),
      "#000000",
    );
    await page
      .getByRole("switch", { name: "Alto contraste", exact: true })
      .click();
    await page
      .getByRole("switch", { name: "Modo escuro", exact: true })
      .click();
    // O build de produção deve reabrir sem rede e manter fotos pendentes no IndexedDB.
    await page.goto(front + "/sincronizacao");
    await page
      .getByRole("button", {
        name: "Ativar uso offline neste dispositivo",
        exact: true,
      })
      .click();
    await page
      .getByText(
        "Uso offline ativado. Os projetos estão disponíveis para novos diários.",
        { exact: true },
      )
      .waitFor();
    await page.evaluate(() =>
      Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject) =>
          setTimeout(
            () => reject(Error("Service worker não ficou pronto.")),
            12000,
          ),
        ),
      ]),
    );
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.goto(front + "/diario");
    await page
      .getByRole("button", { name: "Novo Registro", exact: true })
      .click();
    modal = page.locator("dialog").filter({ has: page.locator("#descricao") });
    await modal.locator("select").first().selectOption(projeto.id);
    await modal
      .locator("#descricao")
      .fill("Diário offline com foto persistida");
    const encoded = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      c.getContext("2d").fillRect(0, 0, 8, 8);
      return c.toDataURL("image/png").split(",")[1];
    });
    await modal
      .locator("input[type=file]")
      .setInputFiles({
        name: "offline.png",
        mimeType: "image/png",
        buffer: Buffer.from(encoded, "base64"),
      });
    await context.setOffline(true);
    await modal
      .getByRole("button", { name: "Salvar registro", exact: true })
      .click();
    await page
      .getByText(
        "Registro guardado neste dispositivo. Acompanhe o envio em Sincronização.",
        { exact: true },
      )
      .waitFor();
    await page.goto(front + "/sincronizacao");
    await page
      .getByRole("heading", { name: "Envios pendentes (1)", exact: true })
      .waitFor();
    await page.reload();
    await page
      .getByText("Diário offline com foto persistida", { exact: true })
      .waitFor();
    await page.evaluate((s) => {
      localStorage.setItem("se_token", s.token);
      localStorage.setItem("se_user", JSON.stringify(s.usuario));
    }, outro);
    await page.reload();
    await page
      .getByRole("heading", { name: "Envios pendentes (0)", exact: true })
      .waitFor();
    assert.equal(
      await page
        .getByText("Diário offline com foto persistida", { exact: true })
        .count(),
      0,
    );
    await page.evaluate((s) => {
      localStorage.setItem("se_token", s.token);
      localStorage.setItem("se_user", JSON.stringify(s.usuario));
    }, session);
    await page.reload();
    await page
      .getByRole("heading", { name: "Envios pendentes (1)", exact: true })
      .waitFor();
    await context.setOffline(false);
    await page
      .getByRole("heading", { name: "Envios pendentes (0)", exact: true })
      .waitFor({ timeout: 30000 });
    const diarios = (
      await (
        await context.request.get(base + "/api/diarios", { headers })
      ).json()
    ).filter((d) => d.descricao === "Diário offline com foto persistida");
    assert.equal(diarios.length, 1);
    assert.equal(diarios[0].fotos.length, 1);
    const foto = await context.request.get(base + diarios[0].fotos[0], {
      headers,
    });
    assert.equal(foto.status(), 200);
    await page.reload();
    assert.equal(
      (
        await (
          await context.request.get(base + "/api/diarios", { headers })
        ).json()
      ).filter((d) => d.descricao === "Diário offline com foto persistida")
        .length,
      1,
    );
    assert.deepEqual(erros, []);
  } catch (e) {
    const pagina = browser.contexts()[0]?.pages()[0];
    if (pagina) { console.log('Falha no navegador:', pagina.url(), await pagina.locator('body').innerText().catch(()=>'')); await pagina.screenshot({path:'.cache/capturas-modulos/falha.png',fullPage:true}).catch(()=>{}); }
    throw e;
  } finally {
    await browser.close();
  }
};
