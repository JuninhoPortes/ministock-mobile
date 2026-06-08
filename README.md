# MiniStock Mobile

Aplicativo mobile desenvolvido em **React Native com Expo** para consulta e gerenciamento de produtos de uma loja fictícia chamada **MiniStock**.

O app permite autenticação, listagem de produtos, busca, filtro por categoria, visualização de detalhes, cadastro, edição, exclusão e logout. Todas as requisições são realizadas com **axios**, consumindo a API pública **DummyJSON**.

## Tecnologias utilizadas

* React Native
* Expo
* TypeScript
* Axios
* React Navigation Native Stack
* AsyncStorage
* DummyJSON API

## Funcionalidades

* Login com autenticação na rota `/auth/login`;
* Persistência do token com AsyncStorage;
* Logout funcional;
* Listagem de produtos com `FlatList`;
* Paginação infinita;
* Pull to refresh;
* Busca por termo;
* Filtro por categoria;
* Tela de detalhes do produto;
* Cadastro de produtos;
* Edição de produtos;
* Exclusão de produtos com confirmação;
* Feedback visual de carregamento, erro e estado vazio;
* Validação dos campos do formulário;
* Formatação de preço e estoque;
* Imagens sugeridas automaticamente para alguns produtos cadastrados.

## Credenciais de teste

Use as credenciais abaixo para acessar o aplicativo:

```txt
Usuário: emilys
Senha: emilyspass
```

## Como executar o projeto

### 1. Clone o repositório

```bash
git clone <URL_DO_REPOSITORIO>
```

### 2. Acesse a pasta do projeto

```bash
cd ministock-mobile
```

### 3. Instale as dependências

```bash
npm install
```

### 4. Execute o projeto

```bash
npx expo start
```

Depois, escolha uma das opções exibidas no terminal:

```txt
a - abrir no Android
w - abrir no navegador
```

Também é possível escanear o QR Code com o aplicativo Expo Go, desde que esteja instalada a versão compatível com o **Expo SDK 56**. Caso a versão disponível na Play Store/App Store não seja compatível, consulte a seção abaixo sobre instalação manual do Expo Go para SDK 56.

## Observação sobre o Expo Go e o Expo SDK 56

Este projeto foi desenvolvido utilizando **Expo SDK 56**.

No momento, a versão do **Expo Go** disponível diretamente na Google Play Store ou App Store pode não ser compatível com projetos criados no SDK 56. A própria documentação/changelog da Expo informa que o Expo Go para SDK 56 não está disponível diretamente nas lojas oficiais de aplicativos. Por isso, ao tentar abrir o projeto pelo celular, pode aparecer a seguinte mensagem:

```txt
Project is incompatible with this version of Expo Go
```

Caso isso aconteça, será necessário instalar manualmente a versão do Expo Go compatível com o **SDK 56** pela página oficial da Expo.

### Como instalar o Expo Go compatível com o SDK 56 no Android

1. Acesse a página oficial do Expo Go:

```txt
https://expo.dev/go
```

2. Na página, selecione as opções:

```txt
SDK Version: SDK 56
Platform: Android
App type: Android device
```

3. Baixe o arquivo `.apk` disponibilizado pela Expo.

4. No celular Android, permita a instalação de aplicativos de fontes externas, caso o sistema solicite essa autorização.

5. Instale o arquivo `.apk` baixado.

6. Após a instalação, volte ao computador e execute o projeto:

```bash
npx expo start -c --lan
```

7. Escaneie o QR Code com o aplicativo Expo Go instalado manualmente.

### Execução pelo navegador

Caso prefira testar pelo navegador, execute:

```bash
npx expo start
```

Depois pressione:

```txt
w
```

Essa opção abre o app no navegador e também permite testar o fluxo principal da aplicação.

### Observação importante

Para testar no celular físico, o computador e o celular devem estar conectados à mesma rede Wi-Fi ao utilizar a opção `--lan`.

Caso o projeto esteja dentro de uma pasta sincronizada com o OneDrive, Google Drive ou serviço semelhante, recomenda-se movê-lo para uma pasta local, por exemplo:

```txt
C:\Projetos\ministock-mobile
```

Isso evita possíveis problemas do Metro Bundler ao indexar arquivos dentro de `node_modules`.


## Estrutura de pastas

```txt
src/
├── assets/
│   └── products/
├── components/
├── contexts/
├── navigation/
├── screens/
├── services/
├── styles/
├── types/
└── utils/
```

## Organização do código

O projeto foi organizado em camadas para manter a separação de responsabilidades.

### `services`

Contém a comunicação com a API.

* `api.ts`: instância única do axios com `baseURL`, `timeout` e interceptors;
* `authService.ts`: serviço de autenticação;
* `productService.ts`: serviços relacionados aos produtos.

As telas não chamam axios diretamente. Elas utilizam os serviços da aplicação.

### `contexts`

Contém o contexto de autenticação.

* Controle do usuário autenticado;
* Persistência do token;
* Restauração da sessão;
* Logout.

### `screens`

Contém as telas principais do app:

* Login;
* Listagem de produtos;
* Detalhes do produto;
* Cadastro e edição de produto.

### `components`

Contém componentes reutilizáveis, como:

* Card de produto;
* Loading;
* Mensagem de erro;
* Estado vazio.

### `utils`

Contém funções auxiliares, como a sugestão automática de imagens para produtos cadastrados.

## Uso do axios

O projeto utiliza uma instância única do axios em:

```txt
src/services/api.ts
```

Essa instância possui:

* `baseURL`;
* `timeout`;
* interceptor de request para injetar o token automaticamente;
* interceptor de response para tratar erros 401, 404, 5xx e timeout.

As chamadas com parâmetros utilizam o objeto `params` do axios, evitando concatenação manual de query string.

## Observação sobre a DummyJSON

A API DummyJSON simula operações de criação, edição e exclusão, mas não persiste essas alterações de forma real no catálogo público.

Por isso, o app mantém as alterações localmente durante a sessão para refletir corretamente o CRUD na interface. Assim, produtos cadastrados aparecem na listagem, produtos editados são atualizados visualmente e produtos excluídos são removidos da tela.

## Produtos sugeridos para cadastro com imagem automática

O app possui imagens locais sugeridas para alguns produtos. Para testar esse recurso, cadastre produtos com títulos contendo uma das palavras abaixo:

```txt
Máscara de Cílios
Notebook Gamer
Smartphone Pro
Perfume Lux
Fone Bluetooth
```

Também funcionam variações com letras maiúsculas/minúsculas ou sem acento, como:

```txt
mascara
notebook
smartphone
celular
perfume
fone
bluetooth
```

## Capturas de tela

### Login

![Tela de login](docs/screenshots/login.png)

### Catálogo de produtos

![Catálogo de produtos](docs/screenshots/catalogo.png)

### Filtro por categoria

![Filtro por categoria](docs/screenshots/filtro-categoria.png)

### Busca por produto

![Busca por produto](docs/screenshots/busca-produto.png)

### Detalhes do produto

![Detalhes do produto](docs/screenshots/detalhes-produto01.png)

![Detalhes do produto com imagem](docs/screenshots/detalhes-produto02.png)

### Cadastro de produto

![Cadastro de produto](docs/screenshots/cadastro-produto.png)

### Edição de produto

![Edição de produto](docs/screenshots/edicao-produto.png)

### Produto criado com imagem automática

![Produto criado com imagem automática](docs/screenshots/produto-criado-imagem.png)

### Confirmação de exclusão

![Confirmação de exclusão](docs/screenshots/confirmacao-exclusao.png)

## Fluxo demonstrado

O app permite demonstrar o fluxo completo:

1. Login;
2. Listagem de produtos;
3. Busca por termo;
4. Filtro por categoria;
5. Visualização de detalhes;
6. Cadastro de produto;
7. Edição de produto;
8. Exclusão com confirmação;
9. Logout.

## Histórico de desenvolvimento

O projeto foi versionado com commits separados por etapas, evitando um único commit genérico. O histórico contempla criação do projeto, instalação de dependências, estrutura inicial, configuração do axios, serviços, autenticação, navegação, login, listagem, detalhes, formulário, sincronização do CRUD e melhorias visuais.

## Autor

Desenvolvido para o projeto avaliativo **MiniStock Mobile**.
