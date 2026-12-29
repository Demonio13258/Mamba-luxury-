-- La lava sube poco a poco: hay que trepar a las estructuras.

local ALTURA_INICIAL = -6
local ALTURA_FINAL = 17 -- las estructuras tienen escalones a 5, 10, 15, 20 y 25
local DANO = 20 -- cada 0.2 segundos

return {
	Nombre = "🌋 Sube la lava",
	Consejo = "¡Trepa lo más alto que puedas!",
	UsaEstructuras = true,

	Ejecutar = function(ronda)
		local lava = Instance.new("Part")
		lava.Name = "Lava"
		lava.Size = Vector3.new(400, 4, 400)
		lava.Color = Color3.fromRGB(255, 85, 0)
		lava.Material = Enum.Material.Neon
		lava.Anchored = true
		lava.CanCollide = false
		lava.Position = ronda.Centro + Vector3.new(0, ALTURA_INICIAL - 2, 0)
		lava.Parent = ronda.Efectos

		while ronda.Activa() do
			-- Llega arriba al 75 % de la ronda y ahí se queda.
			local avance = math.min(ronda.Progreso() / 0.75, 1)
			local altura = ronda.Centro.Y + ALTURA_INICIAL + (ALTURA_FINAL - ALTURA_INICIAL) * avance
			lava.Position = Vector3.new(ronda.Centro.X, altura - 2, ronda.Centro.Z)

			for _, vivo in ronda.Vivos() do
				local pies = vivo.Raiz.Position.Y - vivo.Raiz.Size.Y / 2 - vivo.Humanoide.HipHeight
				if pies < altura - 0.5 then
					vivo.Humanoide:TakeDamage(DANO)
				end
			end
			task.wait(0.2)
		end
	end,
}
