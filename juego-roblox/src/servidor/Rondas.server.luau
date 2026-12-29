-- CEREBRO DEL JUEGO: lobby -> elegir desastre -> ronda -> premios -> repetir.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerScriptService = game:GetService("ServerScriptService")
local ServerStorage = game:GetService("ServerStorage")

local Config = require(ReplicatedStorage.Configuracion)
local DatosJugador = require(ServerScriptService.DatosJugador)
local Estado = ReplicatedStorage.Estado -- sus atributos los lee la interfaz

-- Cargar todos los desastres de la carpeta (basta con añadir un módulo nuevo).
local desastres = {}
for _, modulo in ServerScriptService.Desastres:GetChildren() do
	table.insert(desastres, require(modulo))
end

-- Guardamos una copia de la isla para restaurarla en cada ronda.
local isla = workspace.Isla
local plantillaIsla = isla:Clone()
plantillaIsla.Parent = ServerStorage

local participantes = {} -- [Player] = { Humanoide, Raiz }
local ultimoDesastre

local function anunciar(fase, titulo, texto)
	Estado:SetAttribute("Fase", fase)
	Estado:SetAttribute("Titulo", titulo)
	Estado:SetAttribute("Texto", texto)
end

local function cuentaAtras(segundos, seguir)
	for restante = segundos, 1, -1 do
		Estado:SetAttribute("Tiempo", restante)
		task.wait(1)
		if seguir and not seguir() then
			break
		end
	end
	Estado:SetAttribute("Tiempo", 0)
end

local function sacar(jugador)
	participantes[jugador] = nil
	jugador:SetAttribute("EnRonda", nil)
end

local function contarVivos()
	local total = 0
	for _ in participantes do
		total += 1
	end
	Estado:SetAttribute("Vivos", total)
	return total
end

local function elegirDesastre()
	local opciones = {}
	for _, desastre in desastres do
		if desastre ~= ultimoDesastre or #desastres == 1 then
			table.insert(opciones, desastre)
		end
	end
	ultimoDesastre = opciones[math.random(#opciones)]
	return ultimoDesastre
end

local function restaurarIsla(usaEstructuras)
	isla:Destroy()
	isla = plantillaIsla:Clone()
	if not usaEstructuras then
		isla.Estructuras:Destroy()
	end
	isla.Parent = workspace
end

local function llevarJugadores()
	local listos = {}
	for _, jugador in Players:GetPlayers() do
		local personaje = jugador.Character
		local humanoide = personaje and personaje:FindFirstChildOfClass("Humanoid")
		local raiz = personaje and personaje:FindFirstChild("HumanoidRootPart")
		if humanoide and raiz and humanoide.Health > 0 then
			table.insert(listos, { Jugador = jugador, Personaje = personaje, Humanoide = humanoide, Raiz = raiz })
		end
	end

	for numero, datos in listos do
		local angulo = numero / #listos * math.pi * 2
		local posicion = Config.CentroIsla
			+ Vector3.new(math.cos(angulo) * Config.RadioAparicion, 5, math.sin(angulo) * Config.RadioAparicion)
		participantes[datos.Jugador] = datos
		datos.Jugador:SetAttribute("EnRonda", true)
		datos.Humanoide.Died:Once(function()
			if participantes[datos.Jugador] == datos then
				sacar(datos.Jugador)
			end
		end)
		datos.Humanoide.Sit = false
		datos.Humanoide.Health = datos.Humanoide.MaxHealth
		datos.Personaje:PivotTo(CFrame.lookAt(posicion, Config.CentroIsla + Vector3.new(0, 5, 0)))
	end
end

-- Elimina a quien se cayó de la isla o cuyo personaje ya no existe.
local function vigilarCaidas()
	local alturaMinima = Config.CentroIsla.Y - Config.DistanciaCaida
	for jugador, datos in table.clone(participantes) do
		if not datos.Raiz:IsDescendantOf(workspace) then
			sacar(jugador)
		elseif datos.Raiz.Position.Y < alturaMinima then
			datos.Humanoide.Health = 0
			sacar(jugador)
		end
	end
end

local function jugarRonda()
	local desastre = elegirDesastre()
	restaurarIsla(desastre.UsaEstructuras)
	anunciar("Preparacion", desastre.Nombre, desastre.Consejo)
	llevarJugadores()

	local efectos = Instance.new("Folder")
	efectos.Name = "Efectos"
	efectos.Parent = workspace

	local vigilando = true
	task.spawn(function()
		while vigilando do
			vigilarCaidas()
			task.wait(0.2)
		end
	end)

	local function quedanVivos()
		return contarVivos() > 0
	end
	contarVivos()
	cuentaAtras(Config.TiempoPreparacion, quedanVivos)

	-- Todo lo que un desastre necesita saber de la ronda.
	local inicio = os.clock()
	local activa = true
	local ronda = {
		Isla = isla,
		Efectos = efectos, -- lo que se ponga aquí se borra solo al acabar
		Centro = Config.CentroIsla,
		Radio = Config.RadioIsla,
		Activa = function()
			return activa
		end,
		Progreso = function() -- 0 al empezar, 1 al terminar
			return math.clamp((os.clock() - inicio) / Config.DuracionRonda, 0, 1)
		end,
		Vivos = function()
			local lista = {}
			for _, datos in participantes do
				table.insert(lista, datos)
			end
			return lista
		end,
	}

	-- Apuntamos quién jugó para dar un premio parcial a los eliminados.
	local jugaron = {}
	for jugador in participantes do
		jugaron[jugador] = 0
	end

	anunciar("Ronda", desastre.Nombre, desastre.Consejo)
	task.spawn(desastre.Ejecutar, ronda)
	cuentaAtras(Config.DuracionRonda, function()
		for jugador in participantes do
			jugaron[jugador] = os.clock() - inicio
		end
		return quedanVivos()
	end)
	activa = false
	vigilarCaidas()
	vigilando = false
	efectos:Destroy()

	-- Premios
	local ganadores = {}
	for jugador, segundos in jugaron do
		if participantes[jugador] then
			table.insert(ganadores, jugador.DisplayName)
			DatosJugador.premiar(jugador, Config.MonedasPorSobrevivir, 1)
		else
			DatosJugador.premiar(jugador, math.floor(segundos / Config.SegundosPorMoneda), 0)
		end
	end
	if #ganadores > 0 then
		anunciar("Resultados", "¡Sobrevivieron!", table.concat(ganadores, ", "))
	else
		anunciar("Resultados", "Nadie sobrevivió", "¡La próxima será!")
	end
	cuentaAtras(Config.TiempoResultados)

	-- Devolver a los supervivientes al lobby
	for jugador, datos in table.clone(participantes) do
		sacar(jugador)
		if datos.Personaje.Parent and datos.Humanoide.Health > 0 then
			datos.Humanoide.Health = datos.Humanoide.MaxHealth
			datos.Personaje:PivotTo(
				workspace.Lobby.Aparicion.CFrame + Vector3.new(math.random(-8, 8), 5, math.random(-8, 8))
			)
		end
	end
	contarVivos()
end

Players.PlayerRemoving:Connect(sacar)

while true do
	if #Players:GetPlayers() < Config.JugadoresMinimos then
		anunciar("Espera", "Esperando jugadores", "Hacen falta " .. Config.JugadoresMinimos)
		task.wait(1)
	else
		anunciar("Espera", "Próxima ronda", "Prepárate para el siguiente desastre")
		cuentaAtras(Config.TiempoEspera)
		if #Players:GetPlayers() >= Config.JugadoresMinimos then
			jugarRonda()
		end
	end
end
