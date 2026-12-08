import sys
s=open('shell.html').read()
three=open('node_modules/three/build/three.min.js').read()
game=''.join(open(f).read()+'\n' for f in ['g1_core.js','g2_build.js','g3_life.js','g4_game.js','g5_loop.js'])
s=s.replace('<script>/*THREE*/</script>','<script>'+three+'</script>').replace('<script>/*GAME*/</script>','<script>\n'+game+'</script>')
open(sys.argv[1] if len(sys.argv)>1 else 'medieval.html','w').write(s)
