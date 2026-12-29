-- Entrada y salida de jugadores, guardado automático y tienda de estelas.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")

local DatosJugador = require(ServerScriptService.DatosJugador)
local Estelas = require(ReplicatedStorage.Estelas)

local SEGUNDOS_AUTOGUARDADO = 120

local function buscarEstela(id)
	for _, estela in Estelas do
		if estela.Id == id then
			return estela
		end
	end
	return nil
end

local function ponerEstela(jugador)
	local personaje = jugador.Character
	local raiz = personaje and personaje:FindFirstChild("HumanoidRootPart")
	if not raiz then
		return
	end
	for _, nombre in { "Estela", "EstelaArriba", "EstelaAbajo" } do
		local anterior = raiz:FindFirstChild(nombre)
		if anterior then
			anterior:Destroy()
		end
	end

	local dato = DatosJugador.obtener(jugador)
	local estela = dato and buscarEstela(dato.Equipada)
	if not estela then
		return
	end
	local arriba = Instance.new("Attachment")
	arriba.Name = "EstelaArriba"
	arriba.Position = Vector3.new(0, 1, 0.5)
	arriba.Parent = raiz
	local abajo = Instance.new("Attachment")
	abajo.Name = "EstelaAbajo"
	abajo.Position = Vector3.new(0, -1, 0.5)
	abajo.Parent = raiz

	local efecto = Instance.new("Trail")
	efecto.Name = "Estela"
	efecto.Attachment0 = arriba
	efecto.Attachment1 = abajo
	efecto.Color = ColorSequence.new(estela.Color1, estela.Color2)
	efecto.Transparency = NumberSequence.new(0.2, 1)
	efecto.Lifetime = 0.8
	efecto.LightEmission = 0.5
	efecto.Parent = raiz
end

local function alEntrar(jugador)
	jugador.CharacterAdded:Connect(function(personaje)
		personaje:WaitForChild("HumanoidRootPart", 10)
		ponerEstela(jugador)
	end)
	DatosJugador.cargar(jugador)
	ponerEstela(jugador) -- por si el personaje apareció antes que los datos
end

Players.PlayerAdded:Connect(alEntrar)
for _, jugador in Players:GetPlayers() do
	task.spawn(alEntrar, jugador)
end

Players.PlayerRemoving:Connect(function(jugador)
	DatosJugador.guardar(jugador)
	DatosJugador.olvidar(jugador)
end)

-- Al cerrarse el servidor, guardar a todos a la vez.
game:BindToClose(function()
	local pendientes = 0
	for _, jugador in Players:GetPlayers() do
		pendientes += 1
		task.spawn(function()
			DatosJugador.guardar(jugador)
			pendientes -= 1
		end)
	end
	while pendientes > 0 do
		task.wait()
	end
end)

-- TIENDA: el servidor decide siempre; el cliente solo pide.
local function estadoTienda(jugador, mensaje)
	local dato = DatosJugador.obtener(jugador)
	if not dato then
		return { Compradas = {}, Equipada = "", Mensaje = "Tus datos se están cargando..." }
	end
	return { Compradas = dato.Compradas, Equipada = dato.Equipada, Mensaje = mensaje or "" }
end

ReplicatedStorage.Tienda.OnServerInvoke = function(jugador, id)
	local dato = DatosJugador.obtener(jugador)
	local estela = type(id) == "string" and buscarEstela(id)
	if not dato or not estela then
		return estadoTienda(jugador)
	end

	local mensaje
	if table.find(dato.Compradas, id) then
		if dato.Equipada == id then
			dato.Equipada = ""
			mensaje = "Te quitaste la estela " .. estela.Nombre
		else
			dato.Equipada = id
			mensaje = "Llevas la estela " .. estela.Nombre
		end
	elseif DatosJugador.gastar(jugador, estela.Precio) then
		table.insert(dato.Compradas, id)
		dato.Equipada = id
		mensaje = "¡Compraste la estela " .. estela.Nombre .. "!"
	else
		mensaje = "Te faltan " .. (estela.Precio - dato.Monedas) .. " monedas"
	end
	ponerEstela(jugador)
	return estadoTienda(jugador, mensaje)
end

while true do
	task.wait(SEGUNDOS_AUTOGUARDADO)
	for _, jugador in Players:GetPlayers() do
		task.spawn(DatosJugador.guardar, jugador)
	end
end
