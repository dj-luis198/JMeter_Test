/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.18049490538573, "KoPercent": 1.819505094614265};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8030875866414618, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.19491525423728814, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fc8453e8-2d7f-4a19-b84b-97c6262b7978"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8a612af4-9d93-404c-a62e-04fbe6926272"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fda851d6-c5a5-49ec-b946-76fdb9d6132e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ba58d7b1-24e1-4fb6-8564-9cb9da64f817"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fda851d6-c5a5-49ec-b946-76fdb9d6132e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dbf590d5-63e3-4144-a0c0-b8c5fd11a4a3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fc8453e8-2d7f-4a19-b84b-97c6262b7978"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4661016949152542, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.4230769230769231, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.4230769230769231, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.475, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.7692307692307693, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/613e9386-6eca-4ef0-a402-78454bcd024f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6472a036-980c-4bc2-ae72-03e7c39a1a39"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/385c3277-ac82-4a9f-b421-d80712e9ace8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [0.34375, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=613e9386-6eca-4ef0-a402-78454bcd024f"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.5338983050847458, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.9830508474576272, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.75, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9438502673796791, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ba58d7b1-24e1-4fb6-8564-9cb9da64f817"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=385c3277-ac82-4a9f-b421-d80712e9ace8"], "isController": false}, {"data": [0.9736842105263158, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/05add8e7-c7c6-4b12-b095-d937805f2fe6"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.125, 500, 1500, "login"], "isController": true}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ba2f3f60-db1f-4ec8-a57f-5cd9643492ad"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f0432a45-3932-41a4-9a0e-cb610a6101c1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ba2f3f60-db1f-4ec8-a57f-5cd9643492ad"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/076d3995-da59-47f7-91f6-c86b5737f748"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f0432a45-3932-41a4-9a0e-cb610a6101c1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b67bea5e-c7af-40e8-8a78-a597b3cb9809"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8a612af4-9d93-404c-a62e-04fbe6926272"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.7105263157894737, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=76876077-63f0-428e-ae1c-ac6f201ba2d0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b67bea5e-c7af-40e8-8a78-a597b3cb9809"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2727272727272727, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/76876077-63f0-428e-ae1c-ac6f201ba2d0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.35, 500, 1500, "register"], "isController": true}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1374, 25, 1.819505094614265, 325.8966521106251, 98, 3320, 116.0, 844.5, 1008.5, 1408.25, 5.370586073999953, 742.3275231481934, 3.9444936529659396], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 59, 0, 0.0, 1602.084745762712, 1239, 3771, 1523.0, 1863.0, 2054.0, 3771.0, 0.2567516993481118, 308.95948178042073, 1.2624460998220144], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 112.42857142857143, 106, 117, 112.0, 117.0, 117.0, 117.0, 0.06408026510921108, 0.04974981519709259, 0.022778531738039877], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 301.68749999999994, 211, 1095, 225.0, 640.7000000000005, 1095.0, 1095.0, 0.08061996755046305, 6.145230455011539, 0.18002698564460703], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 433.0, 218, 1090, 418.0, 826.0000000000002, 1090.0, 1090.0, 0.09867187654174807, 8.012451876903544, 0.22023228798702793], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fc8453e8-2d7f-4a19-b84b-97c6262b7978", 3, 0, 0.0, 336.3333333333333, 206, 425, 378.0, 425.0, 425.0, 425.0, 0.01725824080998677, 0.02379187819996548, 0.011067296352758441], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8a612af4-9d93-404c-a62e-04fbe6926272", 1, 0, 0.0, 204.0, 204, 204, 204.0, 204.0, 204.0, 204.0, 4.901960784313726, 0.8856081495098039, 3.379672181372549], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fda851d6-c5a5-49ec-b946-76fdb9d6132e", 1, 0, 0.0, 441.0, 441, 441, 441.0, 441.0, 441.0, 441.0, 2.2675736961451247, 0.4096690759637188, 1.5633857709750567], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ba58d7b1-24e1-4fb6-8564-9cb9da64f817", 1, 0, 0.0, 1307.0, 1307, 1307, 1307.0, 1307.0, 1307.0, 1307.0, 0.7651109410864575, 0.13822805087987758, 0.527508129303749], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fda851d6-c5a5-49ec-b946-76fdb9d6132e", 3, 0, 0.0, 497.0, 239, 927, 325.0, 927.0, 927.0, 927.0, 0.04362050163576881, 0.028043779534714645, 0.02797278262450018], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 11, 0, 0.0, 128.8181818181818, 103, 343, 108.0, 296.60000000000014, 343.0, 343.0, 0.06463326497875915, 0.04803311977425363, 0.032442869335041216], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dbf590d5-63e3-4144-a0c0-b8c5fd11a4a3", 1, 0, 0.0, 206.0, 206, 206, 206.0, 206.0, 206.0, 206.0, 4.854368932038835, 1.5501744538834952, 2.896503337378641], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fc8453e8-2d7f-4a19-b84b-97c6262b7978", 1, 0, 0.0, 431.0, 431, 431, 431.0, 431.0, 431.0, 431.0, 2.320185614849188, 0.41917415893271465, 1.599659222737819], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 11, 0, 0.0, 143.63636363636365, 99, 324, 107.0, 320.2, 324.0, 324.0, 0.06463212569185753, 0.026119090567235038, 0.03636704657626003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 11, 0, 0.0, 219.72727272727272, 105, 909, 109.0, 791.8000000000004, 909.0, 909.0, 0.06463136618956968, 5.302692603307364, 0.03749124171543397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 11, 0, 0.0, 186.0909090909091, 101, 791, 107.0, 694.0000000000003, 791.0, 791.0, 0.06463174593848232, 1.7434620031434531, 0.03755457893886425], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 112.5, 110, 115, 112.5, 115.0, 115.0, 115.0, 0.045859989452202425, 0.013525114076723764, 0.028348997385980602], "isController": false}, {"data": ["https://demoqa.com/books", 59, 0, 0.0, 1040.4406779661017, 808, 3320, 866.0, 1407.0, 1608.0, 3320.0, 0.24581489721604213, 294.08007615574667, 0.4853884005574582], "isController": false}, {"data": ["deleteBook", 13, 3, 23.076923076923077, 720.5384615384615, 112, 1930, 514.0, 1808.8, 1930.0, 1930.0, 0.08257953044008538, 0.017096543411423925, 0.05521637623551682], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 3, 23.076923076923077, 720.5384615384615, 112, 1930, 514.0, 1808.8, 1930.0, 1930.0, 0.08038784041158574, 0.01664279508521111, 0.053750914025204675], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 20, 6, 30.0, 731.9000000000001, 113, 1017, 814.0, 1014.8, 1016.9, 1017.0, 0.09187334340877666, 0.028818083889549866, 0.041450668608256656], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 16, 0, 0.0, 136.25, 101, 329, 108.5, 329.0, 329.0, 329.0, 0.06881631634860626, 0.01841374089796691, 0.039246805417564506], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 13, 0, 0.0, 144.46153846153845, 104, 329, 109.0, 323.4, 329.0, 329.0, 0.06633533019686284, 0.017879444467123192, 0.03906269932491045], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 16, 0, 0.0, 111.56249999999999, 104, 137, 110.0, 121.60000000000002, 137.0, 137.0, 0.0688157243930238, 0.05114137330379992, 0.03454226790821703], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 13, 0, 0.0, 143.30769230769232, 105, 316, 109.0, 310.0, 316.0, 316.0, 0.06633329931625676, 0.017878897081334832, 0.03899672479334626], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 16, 0, 0.0, 145.0625, 100, 334, 108.0, 313.0, 334.0, 334.0, 0.06881602036954203, 0.018548067990228127, 0.04052349636995493], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 16, 0, 0.0, 133.0625, 102, 324, 107.0, 310.0, 324.0, 324.0, 0.06881631634860626, 0.01854814776583528, 0.04045646722837985], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 139.92857142857144, 101, 341, 109.5, 331.5, 341.0, 341.0, 0.06652822459928624, 0.01793143553652637, 0.03911131953981476], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 138.57142857142858, 102, 337, 109.0, 328.0, 337.0, 337.0, 0.06652601167056318, 0.017930839083081487, 0.03917498538803672], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 124.92857142857144, 102, 329, 110.5, 221.5, 329.0, 329.0, 0.06652474720596062, 0.049438801390367215, 0.03339230474986695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 13, 0, 0.0, 127.69230769230771, 103, 315, 108.0, 246.99999999999994, 315.0, 315.0, 0.06633499170812604, 0.017749792703150913, 0.03783167495854063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 168.78571428571428, 102, 338, 108.0, 334.0, 338.0, 338.0, 0.06652601167056318, 0.01780090546653742, 0.03794061603086807], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 13, 0, 0.0, 126.92307692307693, 107, 323, 109.0, 243.79999999999993, 323.0, 323.0, 0.06633465322284363, 0.04929753037361718, 0.03329688648099767], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 13, 0, 0.0, 130.07692307692307, 107, 341, 113.0, 252.19999999999993, 341.0, 341.0, 0.06842033241755349, 0.05385428508647277, 0.02432129003905222], "isController": false}, {"data": ["deleteAccount", 12, 2, 16.666666666666668, 503.33333333333337, 109, 1259, 447.0, 1159.4000000000003, 1259.0, 1259.0, 0.07899466127747533, 0.015415787576772937, 0.053755969856953835], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 20, 0, 0.0, 1091.15, 782, 2254, 1019.5, 1460.6000000000001, 2214.5999999999995, 2254.0, 0.09078900182031949, 0.046990401332782546, 0.041759394391963356], "isController": false}, {"data": ["goToProfile", 13, 3, 23.076923076923077, 236.2307692307692, 109, 402, 212.0, 392.4, 402.0, 402.0, 0.08257166267570297, 0.17610367150134337, 0.05336268134007457], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593277574", 13, 0, 0.0, 291.15384615384613, 217, 640, 225.0, 560.8, 640.0, 640.0, 0.06629608853077668, 0.10274598876791269, 0.1491014569202917], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/613e9386-6eca-4ef0-a402-78454bcd024f", 3, 0, 0.0, 303.3333333333333, 204, 498, 208.0, 498.0, 498.0, 498.0, 0.05485965072689037, 0.045734233564962964, 0.03518017966535613], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6472a036-980c-4bc2-ae72-03e7c39a1a39", 1, 0, 0.0, 293.0, 293, 293, 293.0, 293.0, 293.0, 293.0, 3.4129692832764507, 1.0898837457337884, 2.0364494453924915], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/385c3277-ac82-4a9f-b421-d80712e9ace8", 3, 0, 0.0, 816.6666666666666, 211, 1786, 453.0, 1786.0, 1786.0, 1786.0, 0.024167431968679008, 0.028565086418708814, 0.015497995110122932], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 109.1875, 102, 118, 110.0, 115.2, 118.0, 118.0, 0.08066508361440074, 0.05994739124078023, 0.04049009079863474], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 107.0625, 101, 113, 107.0, 113.0, 113.0, 113.0, 0.08066589697956632, 0.02915670421832225, 0.04558135218730622], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 759.0, 711, 843, 746.5, 843.0, 843.0, 843.0, 0.05894025422896324, 17.33039174394389, 0.0336143637399556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 870.5, 716, 1118, 837.0, 1118.0, 1118.0, 1118.0, 0.058846029364168655, 52.94976066216495, 0.03350315929620149], "isController": false}, {"data": ["addBook", 64, 9, 14.0625, 998.3281250000003, 556, 2209, 886.0, 1585.0, 1734.75, 2209.0, 0.29236293203475466, 77.62024835288891, 1.0663511464395676], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 215.66666666666666, 100, 330, 217.0, 330.0, 330.0, 330.0, 0.05931022211678183, 0.1049512914800866, 0.0328407186916165], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 19, 0, 0.0, 108.7894736842105, 101, 114, 109.0, 113.0, 114.0, 114.0, 0.14034465693117942, 0.10429910539514407, 0.07044643912365842], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 19, 0, 0.0, 117.26315789473685, 99, 296, 108.0, 112.0, 296.0, 296.0, 0.14034362027448258, 0.048647069034288164, 0.07941936982021243], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 19, 0, 0.0, 221.05263157894734, 98, 969, 111.0, 331.0, 969.0, 969.0, 0.1401210941245013, 6.671632265555285, 0.08174210620441455], "isController": false}, {"data": ["https://demoqa.com/books-0", 59, 0, 0.0, 179.76271186440678, 102, 452, 112.0, 430.0, 447.0, 452.0, 0.24681442065543868, 0.18342360753787976, 0.11930970529730679], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=613e9386-6eca-4ef0-a402-78454bcd024f", 1, 0, 0.0, 475.0, 475, 475, 475.0, 475.0, 475.0, 475.0, 2.1052631578947367, 0.38034539473684215, 1.451480263157895], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 19, 0, 0.0, 183.99999999999997, 100, 734, 109.0, 332.0, 734.0, 734.0, 0.140117994100295, 2.2041649382374633, 0.08187713172935103], "isController": false}, {"data": ["https://demoqa.com/books-3", 59, 0, 0.0, 654.5423728813558, 490, 3211, 546.0, 839.0, 866.0, 3211.0, 0.246439162942233, 72.46129645534856, 0.12394157120629883], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 106.66666666666667, 101, 112, 106.5, 112.0, 112.0, 112.0, 0.059312567344477506, 0.04407896850502674, 0.033305396702221254], "isController": false}, {"data": ["https://demoqa.com/books-1", 59, 0, 0.0, 204.5932203389831, 100, 2784, 109.0, 334.0, 411.0, 2784.0, 0.24719392992261574, 0.43741738380837863, 0.1202173604506471], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 585.0526315789474, 105, 1174, 706.0, 1020.0, 1174.0, 1174.0, 0.0875285619517948, 41.46294021971973, 0.04749828110028009], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 175.125, 100, 988, 110.0, 507.1000000000005, 988.0, 988.0, 0.08066996405144727, 4.557070099992941, 0.04699182964520342], "isController": false}, {"data": ["https://demoqa.com/books-2", 59, 0, 0.0, 814.9322033898304, 695, 1321, 750.0, 1007.0, 1094.0, 1321.0, 0.2463023340277111, 221.62327311145597, 0.12363222626000342], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 489.15789473684214, 100, 875, 715.0, 840.0, 875.0, 875.0, 0.08744477172312223, 13.543620271078792, 0.04753820674935567], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 112.53333333333332, 101, 132, 112.0, 123.0, 132.0, 132.0, 0.10278759970397171, 0.07678956423197106, 0.036537779582271196], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 160.5, 104, 712, 109.0, 450.90000000000026, 712.0, 712.0, 0.0806654902949332, 1.5027787843458533, 0.04706799848752206], "isController": false}, {"data": ["deleteBooks", 12, 2, 16.666666666666668, 461.3333333333333, 110, 1307, 457.0, 1079.6000000000008, 1307.0, 1307.0, 0.07780940586034508, 0.015539085447695868, 0.05272144475856389], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books", 187, 9, 4.81283422459893, 174.40106951871658, 100, 962, 114.0, 321.40000000000003, 384.5999999999999, 889.8400000000004, 0.7565643079661771, 1.5738076905571066, 0.36517676978395436], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ba58d7b1-24e1-4fb6-8564-9cb9da64f817", 3, 0, 0.0, 558.0, 206, 1259, 209.0, 1259.0, 1259.0, 1259.0, 0.020679386787250467, 0.024442335099123195, 0.013261195303021948], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 11, 0, 0.0, 148.63636363636363, 103, 320, 113.0, 317.6, 320.0, 320.0, 0.06433689135838573, 0.04982339340546864, 0.022869754350051178], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=385c3277-ac82-4a9f-b421-d80712e9ace8", 1, 0, 0.0, 493.0, 493, 493, 493.0, 493.0, 493.0, 493.0, 2.028397565922921, 0.3664585446247465, 1.3984850405679514], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 19, 0, 0.0, 363.1052631578948, 208, 1080, 400.0, 442.0, 1080.0, 1080.0, 0.14000957960281493, 9.021363550532405, 0.312999417394348], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 16, 0, 0.0, 113.5625, 104, 129, 111.5, 126.2, 129.0, 129.0, 0.07109625989237804, 0.057696281221256, 0.025272498633618756], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/05add8e7-c7c6-4b12-b095-d937805f2fe6", 1, 0, 0.0, 252.0, 252, 252, 252.0, 252.0, 252.0, 252.0, 3.968253968253968, 1.2672061011904763, 2.3677765376984126], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 20, 0, 0.0, 351.2000000000001, 115, 637, 369.5, 600.1000000000001, 635.5, 637.0, 0.08977990456396145, 0.05514800778391773, 0.040593843567494285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 118.8421052631579, 101, 326, 108.0, 112.0, 326.0, 326.0, 0.087527352297593, 0.06504718271334793, 0.04393462800875274], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 152.73684210526315, 100, 330, 108.0, 329.0, 330.0, 330.0, 0.08743873535976437, 0.09251715697554017, 0.046002410317770775], "isController": false}, {"data": ["login", 20, 0, 0.0, 2024.3500000000004, 1213, 3246, 1917.0, 2901.0, 3229.2, 3246.0, 0.09116726001358393, 32.84388682211444, 0.18290431540225274], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593275846", 11, 0, 0.0, 368.6363636363636, 211, 1252, 221.0, 1088.2000000000007, 1252.0, 1252.0, 0.0645915173721822, 7.1159047987093444, 0.1437654414096218], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 124.31249999999999, 105, 304, 113.0, 175.90000000000015, 304.0, 304.0, 0.08070170129274037, 0.06533370153484548, 0.028686932881403806], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ba2f3f60-db1f-4ec8-a57f-5cd9643492ad", 3, 0, 0.0, 361.0, 240, 441, 402.0, 441.0, 441.0, 441.0, 0.019688527495028647, 0.027142224590314557, 0.012625780978257303], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 314.42857142857144, 207, 668, 224.0, 560.0, 668.0, 668.0, 0.0664896774775716, 0.10304601382510366, 0.14953684299887443], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f0432a45-3932-41a4-9a0e-cb610a6101c1", 1, 0, 0.0, 500.0, 500, 500, 500.0, 500.0, 500.0, 500.0, 2.0, 0.361328125, 1.37890625], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ba2f3f60-db1f-4ec8-a57f-5cd9643492ad", 1, 0, 0.0, 473.0, 473, 473, 473.0, 473.0, 473.0, 473.0, 2.1141649048625792, 0.3819536205073996, 1.457617600422833], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/076d3995-da59-47f7-91f6-c86b5737f748", 1, 0, 0.0, 423.0, 423, 423, 423.0, 423.0, 423.0, 423.0, 2.3640661938534278, 0.7549312943262412, 1.410590277777778], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f0432a45-3932-41a4-9a0e-cb610a6101c1", 3, 0, 0.0, 547.6666666666666, 232, 918, 493.0, 918.0, 918.0, 918.0, 0.019717772943271965, 0.02718254180167864, 0.012644535383543548], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b67bea5e-c7af-40e8-8a78-a597b3cb9809", 3, 0, 0.0, 312.3333333333333, 220, 434, 283.0, 434.0, 434.0, 434.0, 0.016461447290445776, 0.02269343400880139, 0.010556331758521543], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8a612af4-9d93-404c-a62e-04fbe6926272", 3, 0, 0.0, 304.0, 212, 464, 236.0, 464.0, 464.0, 464.0, 0.08225939128050452, 0.03722023238278037, 0.05275097683027146], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 19, 0, 0.0, 123.31578947368422, 102, 325, 112.0, 130.0, 325.0, 325.0, 0.13904948698057698, 0.11528614692041979, 0.049427747325126975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 729.7894736842105, 211, 1281, 823.0, 1133.0, 1281.0, 1281.0, 0.08739489613806554, 55.09293667406074, 0.1847843257828743], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 121.36842105263158, 103, 324, 111.0, 117.0, 324.0, 324.0, 0.08604682758933019, 0.06680393352882569, 0.03058695824464472], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=76876077-63f0-428e-ae1c-ac6f201ba2d0", 1, 0, 0.0, 438.0, 438, 438, 438.0, 438.0, 438.0, 438.0, 2.28310502283105, 0.4124750285388128, 1.574093892694064], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b67bea5e-c7af-40e8-8a78-a597b3cb9809", 1, 0, 0.0, 549.0, 549, 549, 549.0, 549.0, 549.0, 549.0, 1.8214936247723132, 0.3290784380692167, 1.2558344717668488], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 16, 0, 0.0, 315.31249999999994, 215, 444, 249.0, 441.9, 444.0, 444.0, 0.06878318251187585, 0.10660049867807321, 0.1546949895750489], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 5, 45.45454545454545, 594.4545454545455, 109, 1220, 854.0, 1188.8000000000002, 1220.0, 1220.0, 0.09783430426468627, 63.85399411326544, 0.14964375250144527], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/76876077-63f0-428e-ae1c-ac6f201ba2d0", 3, 0, 0.0, 309.6666666666667, 216, 425, 288.0, 425.0, 425.0, 425.0, 0.0414519226783469, 0.03455676236303594, 0.02658212489464303], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 138.0, 102, 329, 109.0, 329.0, 329.0, 329.0, 0.09886959100945852, 0.07347632691230267, 0.04962790017466961], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 191.46666666666673, 103, 327, 111.0, 325.8, 327.0, 327.0, 0.09886763600891127, 0.036354453657443414, 0.05583189288680315], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 222.4, 100, 980, 109.0, 590.6000000000003, 980.0, 980.0, 0.09887154608732335, 5.955858437780137, 0.057559203457867546], "isController": false}, {"data": ["register", 20, 6, 30.0, 731.9000000000001, 113, 1017, 814.0, 1014.8, 1016.9, 1017.0, 0.09204373918486064, 0.02887153225212621, 0.041527546390044544], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 235.53333333333333, 100, 811, 115.0, 524.8000000000002, 811.0, 811.0, 0.09874202658135356, 1.9604020816464904, 0.0575802299537229], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 24.0, 0.4366812227074236], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 3, 12.0, 0.2183406113537118], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 8.0, 0.14556040756914118], "isController": false}, {"data": ["401/Unauthorized", 14, 56.0, 1.0189228529839884], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1374, 25, "401/Unauthorized", 14, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 3, "401/Unauthorized", 3, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 20, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 187, 9, "401/Unauthorized", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 11, 5, "Test failed: code expected to contain /200/", 3, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
