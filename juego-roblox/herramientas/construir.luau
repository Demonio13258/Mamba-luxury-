-- Genera IslaDelCaos.rbxl a partir de src/. Uso (desde juego-roblox): lune run herramientas/construir
local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local Instance, Vector3, Color3, CFrame, Enum =
	roblox.Instance, roblox.Vector3, roblox.Color3, roblox.CFrame, roblox.Enum
local UDim2 = roblox.UDim2

local juego = Instance.new("DataModel")
local Workspace = juego:GetService("Workspace")
Workspace.StreamingEnabled = false -- mapa pequeño: se carga entero

local function nuevo(clase, nombre, padre)
	local objeto = Instance.new(clase)
	objeto.Name = nombre
	objeto.Parent = padre
	return objeto
end

local function pieza(padre, nombre, tamano, posicion, color, material, clase)
	local p = nuevo(clase or "Part", nombre, padre)
	p.Anchored = true
	p.Size = tamano
	p.CFrame = CFrame.new(posicion)
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	return p
end

local function codigo(clase, nombre, ruta, padre)
	nuevo(clase, nombre, padre).Source = fs.readFile("src/" .. ruta)
end

-- ISLA: suelo de baldosas de 8x8 con la superficie en Y = 100
local SUELO = 100
local isla = nuevo("Model", "Isla", Workspace)
local suelo = nuevo("Folder", "Suelo", isla)
for i = 0, 17 do
	for j = 0, 17 do
		local claro = (i + j) % 2 == 0
		pieza(suelo, "Baldosa", Vector3.new(8, 3, 8), Vector3.new(-68 + i * 8, SUELO - 1.5, -68 + j * 8),
			if claro then Color3.fromRGB(110, 190, 95) else Color3.fromRGB(95, 172, 82))
	end
end

local estructuras = nuevo("Folder", "Estructuras", isla)
-- Pirámide central: escalones cada 5 studs (un salto normal llega a 7)
for nivel = 1, 5 do
	local ancho = 60 - (nivel - 1) * 11
	pieza(estructuras, "Piramide" .. nivel, Vector3.new(ancho, 5, ancho), Vector3.new(0, SUELO + nivel * 5 - 2.5, 0),
		Color3.fromRGB(225 - nivel * 8, 190 - nivel * 8, 130), Enum.Material.Sandstone)
end
-- Torres de las esquinas: cinco columnas en espiral, de 5 a 25 de alto
local espiral = { { 9, 0 }, { 9, 9 }, { 0, 9 }, { -9, 9 }, { 0, 0 } }
for _, sx in { -1, 1 } do
	for _, sz in { -1, 1 } do
		for nivel, d in espiral do
			local alto = nivel * 5
			pieza(estructuras, "Torre" .. nivel, Vector3.new(9, alto, 9),
				Vector3.new(sx * (54 + d[1]), SUELO + alto / 2, sz * (54 + d[2])),
				Color3.fromRGB(150, 150 + nivel * 8, 190), Enum.Material.Brick)
		end
	end
end

-- LOBBY
local lobby = nuevo("Model", "Lobby", Workspace)
local L = Vector3.new(0, 120, -230)
pieza(lobby, "Base", Vector3.new(80, 4, 60), L + Vector3.new(0, -2, 0), Color3.fromRGB(70, 80, 120))
for _, m in {
	{ Vector3.new(80, 40, 2), Vector3.new(0, 20, 31) },
	{ Vector3.new(80, 40, 2), Vector3.new(0, 20, -31) },
	{ Vector3.new(2, 40, 64), Vector3.new(41, 20, 0) },
	{ Vector3.new(2, 40, 64), Vector3.new(-41, 20, 0) },
} do
	pieza(lobby, "BarreraInvisible", m[1], L + m[2], Color3.new(1, 1, 1)).Transparency = 1
	pieza(lobby, "Borde", Vector3.new(m[1].X, 3, m[1].Z), L + Vector3.new(m[2].X, 1.5, m[2].Z), Color3.fromRGB(255, 200, 60))
end
local aparicion = pieza(lobby, "Aparicion", Vector3.new(24, 1, 24), L + Vector3.new(0, 0.5, 0),
	Color3.fromRGB(60, 130, 255), Enum.Material.SmoothPlastic, "SpawnLocation")
aparicion.Neutral = true
aparicion.Duration = 0
-- El frente por defecto mira a -Z; giramos la aparición para que mires a la isla (+Z)
aparicion.CFrame = CFrame.new(L + Vector3.new(0, 0.5, 0)) * CFrame.Angles(0, math.pi, 0)

local cartel = pieza(lobby, "Cartel", Vector3.new(50, 12, 1), L + Vector3.new(0, 26, 29), Color3.fromRGB(24, 26, 38))
local gui = nuevo("SurfaceGui", "Texto", cartel) -- cara Front = -Z, hacia el lobby
gui.Face = Enum.NormalId.Front
gui.CanvasSize = roblox.Vector2.new(1000, 240)
local titulo = nuevo("TextLabel", "Titulo", gui)
titulo.Size = UDim2.fromScale(1, 1)
titulo.BackgroundTransparency = 1
titulo.Text = "ISLA DEL CAOS"
titulo.TextScaled = true
titulo.FontFace = roblox.Font.fromEnum(Enum.Font.GothamBlack)
titulo.TextColor3 = Color3.fromRGB(255, 215, 80)

-- LUZ
local luz = juego:GetService("Lighting")
luz.ClockTime = 15
luz.Brightness = 2.5
luz.GlobalShadows = true
luz.OutdoorAmbient = Color3.fromRGB(130, 130, 140)

-- CÓDIGO
local RS = juego:GetService("ReplicatedStorage")
nuevo("Folder", "Estado", RS)
nuevo("RemoteFunction", "Tienda", RS)
codigo("ModuleScript", "Configuracion", "compartido/Configuracion.luau", RS)
codigo("ModuleScript", "Estelas", "compartido/Estelas.luau", RS)

local SSS = juego:GetService("ServerScriptService")
codigo("ModuleScript", "DatosJugador", "servidor/DatosJugador.luau", SSS)
codigo("Script", "Jugadores", "servidor/Jugadores.server.luau", SSS)
codigo("Script", "Rondas", "servidor/Rondas.server.luau", SSS)
local desastres = nuevo("Folder", "Desastres", SSS)
for _, archivo in fs.readDir("src/servidor/Desastres") do
	codigo("ModuleScript", (archivo:gsub("%.luau$", "")), "servidor/Desastres/" .. archivo, desastres)
end

local pantalla = nuevo("ScreenGui", "Interfaz", juego:GetService("StarterGui"))
pantalla.ResetOnSpawn = false
codigo("LocalScript", "Interfaz", "cliente/Interfaz.client.luau", pantalla)

fs.writeFile("IslaDelCaos.rbxl", roblox.serializePlace(juego))
print("Creado IslaDelCaos.rbxl")
