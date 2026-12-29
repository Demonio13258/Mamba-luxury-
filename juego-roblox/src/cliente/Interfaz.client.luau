-- INTERFAZ: marcador superior, anuncios, tienda y modo espectador.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Estelas = require(ReplicatedStorage:WaitForChild("Estelas"))
local Estado = ReplicatedStorage:WaitForChild("Estado")
local Tienda = ReplicatedStorage:WaitForChild("Tienda")

local yo = Players.LocalPlayer
local pantalla = script.Parent

local OSCURO = Color3.fromRGB(24, 26, 38)
local AZUL = Color3.fromRGB(60, 130, 255)
local VERDE = Color3.fromRGB(50, 180, 95)
local BLANCO = Color3.new(1, 1, 1)

-- Crea un elemento con esquinas redondeadas y las propiedades indicadas.
local function crear(clase, padre, propiedades)
	local elemento = Instance.new(clase)
	elemento.BorderSizePixel = 0
	elemento.BackgroundColor3 = OSCURO
	if clase == "TextLabel" or clase == "TextButton" then
		elemento.Font = Enum.Font.GothamBold
		elemento.TextColor3 = BLANCO
		elemento.TextSize = 18
		elemento.TextWrapped = true
	end
	for nombre, valor in propiedades do
		elemento[nombre] = valor
	end
	local esquina = Instance.new("UICorner")
	esquina.CornerRadius = UDim.new(0, 10)
	esquina.Parent = elemento
	elemento.Parent = padre
	return elemento
end

-- MARCADOR SUPERIOR
local barra = crear("TextLabel", pantalla, {
	Name = "Barra",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 8),
	Size = UDim2.fromOffset(330, 44),
	BackgroundTransparency = 0.2,
	Text = "",
})

-- ANUNCIO CENTRAL
local anuncio = crear("Frame", pantalla, {
	Name = "Anuncio",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 62),
	Size = UDim2.new(0.9, 0, 0, 90),
	BackgroundTransparency = 0.2,
	Visible = false,
})
local limite = Instance.new("UISizeConstraint")
limite.MaxSize = Vector2.new(520, 90)
limite.Parent = anuncio
local anuncioTitulo = crear("TextLabel", anuncio, {
	Size = UDim2.fromScale(1, 0.55),
	BackgroundTransparency = 1,
	TextSize = 28,
	TextColor3 = Color3.fromRGB(255, 215, 80),
})
local anuncioTexto = crear("TextLabel", anuncio, {
	Position = UDim2.fromScale(0, 0.52),
	Size = UDim2.fromScale(1, 0.42),
	BackgroundTransparency = 1,
})

local sonido = Instance.new("Sound")
sonido.SoundId = "rbxasset://sounds/electronicpingshort.wav"
sonido.Volume = 0.4
sonido.Parent = pantalla

-- BOTONES
local botonTienda = crear("TextButton", pantalla, {
	Name = "BotonTienda",
	AnchorPoint = Vector2.new(0, 0.5),
	Position = UDim2.new(0, 12, 0.45, 0),
	Size = UDim2.fromOffset(120, 46),
	BackgroundColor3 = AZUL,
	Text = "🛒 Tienda",
})
local botonEspectar = crear("TextButton", pantalla, {
	Name = "BotonEspectar",
	AnchorPoint = Vector2.new(0, 0.5),
	Position = UDim2.new(0, 12, 0.45, 54),
	Size = UDim2.fromOffset(120, 46),
	Text = "👁 Espectar",
	Visible = false,
})

-- TIENDA
local panel = crear("Frame", pantalla, {
	Name = "Panel",
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.5),
	Size = UDim2.fromScale(0.9, 0.8),
	Visible = false,
	ZIndex = 5,
})
local limitePanel = Instance.new("UISizeConstraint")
limitePanel.MaxSize = Vector2.new(400, 430)
limitePanel.Parent = panel
crear("TextLabel", panel, {
	Size = UDim2.new(1, 0, 0, 50),
	BackgroundTransparency = 1,
	TextSize = 24,
	Text = "Estelas",
	ZIndex = 6,
})
local botonCerrar = crear("TextButton", panel, {
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -8, 0, 8),
	Size = UDim2.fromOffset(36, 36),
	BackgroundColor3 = Color3.fromRGB(210, 60, 60),
	Text = "X",
	ZIndex = 6,
})
local mensajeTienda = crear("TextLabel", panel, {
	AnchorPoint = Vector2.new(0, 1),
	Position = UDim2.fromScale(0, 1),
	Size = UDim2.new(1, 0, 0, 38),
	BackgroundTransparency = 1,
	TextSize = 16,
	Text = "",
	ZIndex = 6,
})
local lista = crear("ScrollingFrame", panel, {
	Position = UDim2.fromOffset(12, 54),
	Size = UDim2.new(1, -24, 1, -96),
	BackgroundTransparency = 1,
	CanvasSize = UDim2.new(),
	AutomaticCanvasSize = Enum.AutomaticSize.Y,
	ScrollBarThickness = 6,
	ZIndex = 6,
})
local orden = Instance.new("UIListLayout")
orden.Padding = UDim.new(0, 8)
orden.SortOrder = Enum.SortOrder.LayoutOrder
orden.Parent = lista

local botonesEstela = {}
local ocupado = false

local function pedirTienda(id)
	if ocupado then
		return
	end
	ocupado = true
	local ok, estado = pcall(function()
		return Tienda:InvokeServer(id)
	end)
	ocupado = false
	if not ok or not estado then
		mensajeTienda.Text = "No se pudo conectar con la tienda"
		return
	end
	mensajeTienda.Text = estado.Mensaje
	for _, estela in Estelas do
		local boton = botonesEstela[estela.Id]
		if estado.Equipada == estela.Id then
			boton.Text = "Quitar"
			boton.BackgroundColor3 = VERDE
		elseif table.find(estado.Compradas, estela.Id) then
			boton.Text = "Usar"
			boton.BackgroundColor3 = AZUL
		else
			boton.Text = "🪙 " .. estela.Precio
			boton.BackgroundColor3 = Color3.fromRGB(190, 130, 20)
		end
	end
end

for numero, estela in Estelas do
	local fila = crear("Frame", lista, {
		Size = UDim2.new(1, -10, 0, 52),
		BackgroundColor3 = Color3.fromRGB(42, 46, 64),
		LayoutOrder = numero,
		ZIndex = 6,
	})
	local muestra = crear("Frame", fila, {
		Position = UDim2.fromOffset(8, 10),
		Size = UDim2.fromOffset(32, 32),
		BackgroundColor3 = BLANCO,
		ZIndex = 7,
	})
	local degradado = Instance.new("UIGradient")
	degradado.Color = ColorSequence.new(estela.Color1, estela.Color2)
	degradado.Rotation = 45
	degradado.Parent = muestra
	crear("TextLabel", fila, {
		Position = UDim2.fromOffset(52, 0),
		Size = UDim2.new(1, -172, 1, 0),
		BackgroundTransparency = 1,
		TextXAlignment = Enum.TextXAlignment.Left,
		Text = estela.Nombre,
		ZIndex = 7,
	})
	local boton = crear("TextButton", fila, {
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -8, 0.5, 0),
		Size = UDim2.fromOffset(104, 36),
		Text = "...",
		ZIndex = 7,
	})
	botonesEstela[estela.Id] = boton
	boton.Activated:Connect(function()
		pedirTienda(estela.Id)
	end)
end

botonTienda.Activated:Connect(function()
	panel.Visible = not panel.Visible
	if panel.Visible then
		pedirTienda(nil)
	end
end)
botonCerrar.Activated:Connect(function()
	panel.Visible = false
end)

-- MODO ESPECTADOR
local observado = nil

local function humanoideDe(jugador)
	local personaje = jugador and jugador.Character
	return personaje and personaje:FindFirstChildOfClass("Humanoid")
end

local function dejarDeObservar()
	if observado then
		observado = nil
		local humanoide = humanoideDe(yo)
		if humanoide then
			workspace.CurrentCamera.CameraSubject = humanoide
		end
	end
	botonEspectar.Text = "👁 Espectar"
end

local function observarSiguiente()
	local vivos = {}
	for _, jugador in Players:GetPlayers() do
		if jugador ~= yo and jugador:GetAttribute("EnRonda") and humanoideDe(jugador) then
			table.insert(vivos, jugador)
		end
	end
	-- Cada pulsación pasa al siguiente; después del último, vuelves a tu personaje.
	local indice = (table.find(vivos, observado) or 0) + 1
	local siguiente = vivos[indice]
	if not siguiente then
		dejarDeObservar()
		return
	end
	observado = siguiente
	workspace.CurrentCamera.CameraSubject = humanoideDe(siguiente)
	botonEspectar.Text = "👁 " .. siguiente.DisplayName
end

botonEspectar.Activated:Connect(observarSiguiente)

-- ACTUALIZACIÓN SEGÚN EL ESTADO DE LA RONDA
local function actualizar()
	local fase = Estado:GetAttribute("Fase")
	local tiempo = Estado:GetAttribute("Tiempo") or 0
	local vivos = Estado:GetAttribute("Vivos") or 0

	if fase == "Ronda" then
		barra.Text = "⏱ " .. tiempo .. "   ·   Vivos: " .. vivos
	elseif fase == "Preparacion" then
		barra.Text = "Empieza en " .. tiempo
	elseif fase == "Resultados" then
		barra.Text = "Fin de la ronda"
	else
		barra.Text = (Estado:GetAttribute("Titulo") or "") .. (if tiempo > 0 then ": " .. tiempo else "")
	end

	local puedeObservar = fase == "Ronda" and not yo:GetAttribute("EnRonda") and vivos > 0
	botonEspectar.Visible = puedeObservar
	if observado and not (puedeObservar and observado.Parent and observado:GetAttribute("EnRonda")) then
		dejarDeObservar()
	end
end

local function mostrarAnuncio()
	local fase = Estado:GetAttribute("Fase")
	anuncio.Visible = fase == "Preparacion" or fase == "Resultados"
	if anuncio.Visible then
		anuncioTitulo.Text = Estado:GetAttribute("Titulo") or ""
		anuncioTexto.Text = Estado:GetAttribute("Texto") or ""
	end
end

local function saltito()
	sonido:Play()
	anuncio.Position = UDim2.new(0.5, 0, 0, 30)
	TweenService:Create(anuncio, TweenInfo.new(0.4, Enum.EasingStyle.Back), { Position = UDim2.new(0.5, 0, 0, 62) }):Play()
end

Estado.AttributeChanged:Connect(function(nombre)
	mostrarAnuncio()
	actualizar()
	if nombre == "Fase" and anuncio.Visible then
		saltito()
	end
end)
yo:GetAttributeChangedSignal("EnRonda"):Connect(actualizar)
yo.CharacterAdded:Connect(function()
	observado = nil -- al reaparecer, Roblox devuelve la cámara a tu personaje
	actualizar()
end)

mostrarAnuncio()
actualizar()
