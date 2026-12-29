-- Las baldosas del suelo se ponen rojas y desaparecen.

local AVISO = 1.2 -- segundos en rojo antes de caer
local PARTE_QUE_CAE = 0.55 -- fracción del suelo que desaparece durante la ronda
local BAJO_JUGADORES = 0.3 -- probabilidad de elegir la baldosa bajo un jugador

local function romper(baldosa)
	baldosa.Color = Color3.fromRGB(255, 50, 50)
	baldosa.Material = Enum.Material.Neon
	task.wait(AVISO)
	baldosa:Destroy()
end

-- Posición en la lista de la baldosa más cercana al jugador.
local function masCercana(baldosas, posicion)
	local mejor, mejorDistancia = 1, math.huge
	for indice, baldosa in baldosas do
		local distancia = (baldosa.Position - posicion).Magnitude
		if distancia < mejorDistancia then
			mejor, mejorDistancia = indice, distancia
		end
	end
	return mejor
end

return {
	Nombre = "🧊 Suelo frágil",
	Consejo = "¡No te quedes quieto! Las baldosas rojas se caen",
	UsaEstructuras = false, -- sin torres, para que nadie se refugie en ellas

	Ejecutar = function(ronda)
		local baldosas = ronda.Isla.Suelo:GetChildren()
		local total = math.floor(#baldosas * PARTE_QUE_CAE)
		local rotas = 0
		while ronda.Activa() do
			-- Rompemos las que toquen según el tiempo transcurrido.
			while rotas < total * ronda.Progreso() and #baldosas > 0 do
				local vivos = ronda.Vivos()
				local indice = math.random(#baldosas)
				if #vivos > 0 and math.random() < BAJO_JUGADORES then
					indice = masCercana(baldosas, vivos[math.random(#vivos)].Raiz.Position)
				end
				task.spawn(romper, table.remove(baldosas, indice))
				rotas += 1
			end
			task.wait(0.1)
		end
	end,
}
