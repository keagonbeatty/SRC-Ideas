using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class AddChampionTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DivisionChampions");

            migrationBuilder.DropTable(
                name: "FunctionalAreaChampions");

            migrationBuilder.DropTable(
                name: "SpaceChampions");

            migrationBuilder.CreateTable(
                name: "Champions",
                columns: table => new
                {
                    DivisionId = table.Column<string>(type: "TEXT", nullable: false),
                    SpaceId = table.Column<string>(type: "TEXT", nullable: false),
                    FunctionalAreaId = table.Column<string>(type: "TEXT", nullable: false),
                    UserId = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Champions", x => new { x.DivisionId, x.SpaceId, x.FunctionalAreaId });
                    table.ForeignKey(
                        name: "FK_Champions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Champions_Divisions_DivisionId",
                        column: x => x.DivisionId,
                        principalTable: "Divisions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Champions_FunctionalAreas_FunctionalAreaId",
                        column: x => x.FunctionalAreaId,
                        principalTable: "FunctionalAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Champions_Spaces_SpaceId",
                        column: x => x.SpaceId,
                        principalTable: "Spaces",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Champions_FunctionalAreaId",
                table: "Champions",
                column: "FunctionalAreaId");

            migrationBuilder.CreateIndex(
                name: "IX_Champions_SpaceId",
                table: "Champions",
                column: "SpaceId");

            migrationBuilder.CreateIndex(
                name: "IX_Champions_UserId",
                table: "Champions",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Champions");

            migrationBuilder.CreateTable(
                name: "DivisionChampions",
                columns: table => new
                {
                    DivisionId = table.Column<string>(type: "TEXT", nullable: false),
                    UserId = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DivisionChampions", x => new { x.DivisionId, x.UserId });
                    table.ForeignKey(
                        name: "FK_DivisionChampions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_DivisionChampions_Divisions_DivisionId",
                        column: x => x.DivisionId,
                        principalTable: "Divisions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "FunctionalAreaChampions",
                columns: table => new
                {
                    FunctionalAreaId = table.Column<string>(type: "TEXT", nullable: false),
                    UserId = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_FunctionalAreaChampions", x => new { x.FunctionalAreaId, x.UserId });
                    table.ForeignKey(
                        name: "FK_FunctionalAreaChampions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_FunctionalAreaChampions_FunctionalAreas_FunctionalAreaId",
                        column: x => x.FunctionalAreaId,
                        principalTable: "FunctionalAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "SpaceChampions",
                columns: table => new
                {
                    SpaceId = table.Column<string>(type: "TEXT", nullable: false),
                    UserId = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SpaceChampions", x => new { x.SpaceId, x.UserId });
                    table.ForeignKey(
                        name: "FK_SpaceChampions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_SpaceChampions_Spaces_SpaceId",
                        column: x => x.SpaceId,
                        principalTable: "Spaces",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DivisionChampions_UserId",
                table: "DivisionChampions",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_FunctionalAreaChampions_UserId",
                table: "FunctionalAreaChampions",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_SpaceChampions_UserId",
                table: "SpaceChampions",
                column: "UserId");
        }
    }
}
