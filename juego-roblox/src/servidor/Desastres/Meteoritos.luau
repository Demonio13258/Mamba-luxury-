-- Caen meteoritos. Un círculo rojo avisa de dónde va a golpear cada uno.

local TweenService = game:GetService("TweenService")

local AVISO = 1.5 -- segundos entre el aviso y el impacto
local RADIO = 11 -- tamaño de la zona de daño
local DANO = 50

local function lanzar(ronda, x, z)
	-- Buscamos la superficie (suelo o estructura) que hay en ese punto.
	local filtro = RaycastParams.new()
	filtro.FilterType = Enum.RaycastFilterType.Include
	filtro.FilterDescendantsInstances = { ronda.Isla }
	local golpe = workspace:Raycast(Vector3.new(x, ronda.Centro.Y + 100, z), Vector3.new(0, -150, 0), filtro)
	if not golpe then
		return
	end
	local objetivo = golpe.Position

	local aviso = Instance.new("Part")
	aviso.Shape = Enum.PartType.Cylinder
	aviso.Size = Vector3.new(0.3, RADIO * 2, RADIO * 2)
	aviso.CFrame = CFrame.new(objetivo + Vector3.new(0, 0.2, 0)) * CFrame.Angles(0, 0, math.pi / 2)
	aviso.Color = Color3.fromRGB(255, 40, 40)
	aviso.Material = Enum.Material.Neon
	aviso.Transparency = 0.5
	aviso.Anchored = true
	aviso.CanCollide = false
	aviso.Parent = ronda.Efectos

	local roca = Instance.new("Part")
	roca.Shape = Enum.PartType.Ball
	roca.Size = Vector3.new(9, 9, 9)
	roca.Position = objetivo + Vector3.new(30, 140, 0)
	roca.Color = Color3.fromRGB(90, 55, 40)
	roca.Material = Enum.Material.Slate
	roca.Anchored = true
	roca.CanCollide = false
	local fuego = Instance.new("Fire")
	fuego.Size = 14
	fuego.Parent = roca
	roca.Parent = ronda.Efectos
	TweenService:Create(roca, TweenInfo.new(AVISO, Enum.EasingStyle.Quad, Enum.EasingDirection.In), { Position = objetivo }):Play()

	task.wait(AVISO)
	aviso:Destroy()
	roca:Destroy()
	if not ronda.Activa() then
		return
	end

	local explosion = Instance.new("Explosion") -- solo visual; el daño lo calculamos abajo
	explosion.BlastPressure = 0
	explosion.DestroyJointRadiusPercent = 0
	explosion.BlastRadius = RADIO
	explosion.Position = objetivo
	explosion.Parent = ronda.Efectos

	for _, vivo in ronda.Vivos() do
		if (vivo.Raiz.Position - objetivo).Magnitude <= RADIO + 1 then
			vivo.Humanoide:TakeDamage(DANO)
		end
	end
end

return {
	Nombre = "☄️ Lluvia de meteoritos",
	Consejo = "¡Aléjate de los círculos rojos!",
	UsaEstructuras = true,

	Ejecutar = function(ronda)
		while ronda.Activa() do
			local vivos = ronda.Vivos()
			local x = ronda.Centro.X + (math.random() * 2 - 1) * ronda.Radio
			local z = ronda.Centro.Z + (math.random() * 2 - 1) * ronda.Radio
			if #vivos > 0 and math.random() < 0.4 then
				-- Algunos van directos hacia un jugador, para que nadie se quede quieto.
				local posicion = vivos[math.random(#vivos)].Raiz.Position
				x, z = posicion.X, posicion.Z
			end
			task.spawn(lanzar, ronda, x, z)
			task.wait(0.8 - 0.5 * ronda.Progreso()) -- cada vez más rápido
		end
	end,
}
