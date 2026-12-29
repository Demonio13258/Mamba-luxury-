-- Carga, guarda y modifica los datos de cada jugador (monedas, victorias y estelas).

local DataStoreService = game:GetService("DataStoreService")

local INTENTOS = 3

local DatosJugador = {}
local datos = {} -- [Player] = datos cargados
local puedeGuardar = {} -- [Player] = true solo si la carga funcionó

local almacenListo, almacen = pcall(function()
	return DataStoreService:GetDataStore("DatosJugador_v1")
end)
if not almacenListo then
	warn("El guardado no está disponible (es normal si aún no has publicado el juego):", almacen)
end

local function reintentar(accion)
	local ok, resultado
	for intento = 1, INTENTOS do
		ok, resultado = pcall(accion)
		if ok then
			break
		end
		if intento < INTENTOS then
			task.wait(intento)
		end
	end
	return ok, resultado
end

local function clave(jugador)
	return "jugador_" .. jugador.UserId
end

local function actualizarMarcador(jugador)
	local marcador = jugador:FindFirstChild("leaderstats")
	local dato = datos[jugador]
	if marcador and dato then
		marcador.Victorias.Value = dato.Victorias
		marcador.Monedas.Value = dato.Monedas
	end
end

function DatosJugador.cargar(jugador)
	local ok, guardado = false, nil
	if almacenListo then
		ok, guardado = reintentar(function()
			return almacen:GetAsync(clave(jugador))
		end)
		if not ok then
			-- Si falla la carga no guardamos después, para no borrar el progreso real.
			warn("No se pudieron cargar los datos de " .. jugador.Name .. ":", guardado)
		end
	end
	if not jugador.Parent then
		return -- se fue mientras cargaba
	end

	guardado = if ok and type(guardado) == "table" then guardado else {}
	datos[jugador] = {
		Monedas = guardado.Monedas or 0,
		Victorias = guardado.Victorias or 0,
		Compradas = guardado.Compradas or {}, -- lista de Ids
		Equipada = guardado.Equipada or "",
	}
	puedeGuardar[jugador] = ok

	local marcador = Instance.new("Folder")
	marcador.Name = "leaderstats" -- Roblox exige este nombre para mostrar la tabla
	for _, nombre in { "Victorias", "Monedas" } do
		local valor = Instance.new("IntValue")
		valor.Name = nombre
		valor.Parent = marcador
	end
	marcador.Parent = jugador
	actualizarMarcador(jugador)
end

function DatosJugador.guardar(jugador)
	local dato = datos[jugador]
	if not dato or not puedeGuardar[jugador] then
		return
	end
	local ok, problema = reintentar(function()
		almacen:SetAsync(clave(jugador), dato)
	end)
	if not ok then
		warn("No se pudieron guardar los datos de " .. jugador.Name .. ":", problema)
	end
end

function DatosJugador.olvidar(jugador)
	datos[jugador] = nil
	puedeGuardar[jugador] = nil
end

function DatosJugador.obtener(jugador)
	return datos[jugador]
end

function DatosJugador.premiar(jugador, monedas, victorias)
	local dato = datos[jugador]
	if dato then
		dato.Monedas += monedas
		dato.Victorias += victorias
		actualizarMarcador(jugador)
	end
end

function DatosJugador.gastar(jugador, precio)
	local dato = datos[jugador]
	if not dato or dato.Monedas < precio then
		return false
	end
	dato.Monedas -= precio
	actualizarMarcador(jugador)
	return true
end

return DatosJugador
