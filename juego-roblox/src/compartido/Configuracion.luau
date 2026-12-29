-- CONFIGURACIÓN DEL JUEGO
-- Cambia estos números para ajustar el juego. No hace falta tocar nada más.

return {
	-- Rondas
	JugadoresMinimos = 1, -- con 1 puedes probarlo solo; al publicar, prueba con 2 o más
	TiempoEspera = 15, -- segundos en el lobby entre rondas
	TiempoPreparacion = 5, -- segundos en la isla antes de que empiece el desastre
	DuracionRonda = 60, -- segundos que hay que sobrevivir
	TiempoResultados = 5, -- segundos mostrando a los ganadores

	-- Premios
	MonedasPorSobrevivir = 50,
	SegundosPorMoneda = 3, -- si te eliminan, ganas 1 moneda por cada 3 segundos aguantados

	-- Mapa (si mueves la isla en Studio, cambia también estos valores)
	CentroIsla = Vector3.new(0, 100, 0), -- centro de la superficie del suelo
	RadioIsla = 72, -- mitad del ancho de la isla
	RadioAparicion = 45, -- distancia al centro donde aparecen los jugadores
	DistanciaCaida = 15, -- si caes esto por debajo del suelo, quedas eliminado
}
