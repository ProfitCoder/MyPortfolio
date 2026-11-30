<script setup>
</script>

<template>
  <header>
    <h1>My Portfolio</h1>
    <div id="horaDia"></div>
  </header>

  <main></main>
  <footer></footer>

  <div class="fondo-espacial" aria-hidden="true">
    <div class="estrellas"></div>
    <span class="fugaz"></span>
    <span class="fugaz"></span>
    <span class="fugaz"></span>
  </div>
</template>

<style scoped>
header {
  line-height: 1.5;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
