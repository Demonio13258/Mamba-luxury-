-- El gas cubre la isla: solo se está a salvo dentro del círculo verde, que encoge.

local RADIO_FINAL = 14
local DANO = 6 -- cada medio segundo fuera del círculo
local POSTES = 28

local function crearPieza(ronda, color, transparencia)
	local pieza = Instance.new("Part")
	pieza.Color = color
	pieza.Transparency = transparencia
	pieza.Material = Enum.Material.Neon
	pieza.Anchored = true
	pieza.CanCollide = false
	pieza.CastShadow = false
	pieza.Parent = ronda.Efectos
	return pieza
end

return {
	Nombre = "☣️ Gas tóxico",
	Consejo = "¡Quédate dentro del círculo verde!",
	UsaEstructuras = true,

	Ejecutar = function(ronda)
		local verde = Color3.fromRGB(80, 255, 120)
		local disco = crearPieza(ronda, verde, 0.75)
		disco.Shape = Enum.PartType.Cylinder
		local postes = {}
		for numero = 1, POSTES do
			postes[numero] = crearPieza(ronda, verde, 0.4)
			postes[numero].Size = Vector3.new(0.8, 40, 0.8)
		end

		-- El círculo empieza cubriendo la isla y se desplaza hacia un punto al azar.
		local angulo = math.random() * math.pi * 2
		local destino = Vector3.new(math.cos(angulo), 0, math.sin(angulo)) * (ronda.Radio * 0.5)
		local radioInicial = ronda.Radio * 1.45
		local siguienteDano = 0

		while ronda.Activa() do
			local avance = math.min(ronda.Progreso() / 0.85, 1)
			local radio = radioInicial + (RADIO_FINAL - radioInicial) * avance
			local centro = ronda.Centro + destino * avance

			disco.Size = Vector3.new(0.3, radio * 2, radio * 2)
			disco.CFrame = CFrame.new(centro + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2)
			for numero, poste in postes do
				local giro = numero / POSTES * math.pi * 2
				poste.Position = centro + Vector3.new(math.cos(giro) * radio, 20, math.sin(giro) * radio)
			end

			if os.clock() >= siguienteDano then
				siguienteDano = os.clock() + 0.5
				for _, vivo in ronda.Vivos() do
					local separacion = vivo.Raiz.Position - centro
					if Vector3.new(separacion.X, 0, separacion.Z).Magnitude > radio then
						vivo.Humanoide:TakeDamage(DANO)
					end
				end
			end
			task.wait(0.1)
		end
	end,
}
